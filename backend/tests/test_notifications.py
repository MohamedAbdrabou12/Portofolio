from __future__ import annotations

import json
from datetime import UTC, datetime, timedelta

import httpx
import pytest
from pydantic import ValidationError
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.config import Settings
from app.modules.contact.models import Submission
from app.modules.notifications.models import Notification
from app.modules.notifications.providers import (
    EmailError,
    EmailMessage,
    ResendProvider,
    _clean_header,
    build_provider,
)
from app.modules.notifications.service import MAX_ATTEMPTS, deliver, dispatch_due, enqueue
from app.modules.notifications.templates import render


class FakeProvider:
    name = "fake"

    def __init__(self, fail: EmailError | None = None) -> None:
        self.fail = fail
        self.sent: list[EmailMessage] = []

    async def send(self, message: EmailMessage) -> str:
        if self.fail:
            raise self.fail
        self.sent.append(message)
        return f"msg-{len(self.sent)}"


async def _new_notification(
    sm: async_sessionmaker[AsyncSession], settings: Settings, subject: str = "Hello"
) -> int:
    async with sm() as session:
        s = Submission(
            kind="contact",
            name="Grace",
            email="grace@example.com",
            subject=subject,
            message="A message long enough.",
            client_hash="x",
            details={"locale": "en"},
        )
        session.add(s)
        await session.flush()
        n = enqueue(session, s, settings)
        await session.commit()
        return n.id


async def _get(sm: async_sessionmaker[AsyncSession], nid: int) -> Notification:
    async with sm() as session:
        n = await session.get(Notification, nid)
        assert n is not None
        return n


async def test_successful_delivery_is_recorded(
    sessionmaker: async_sessionmaker[AsyncSession], settings: Settings
) -> None:
    nid = await _new_notification(sessionmaker, settings)
    provider = FakeProvider()
    assert await deliver(sessionmaker, provider, settings, nid) == "sent"
    n = await _get(sessionmaker, nid)
    assert (n.status, n.attempts, n.provider_message_id) == ("sent", 1, "msg-1")
    assert provider.sent[0].to == settings.notify_email_to
    assert provider.sent[0].reply_to == "grace@example.com"
    # Duplicate protection: a sent notification is never claimed again.
    assert await deliver(sessionmaker, provider, settings, nid) == "skipped"
    assert len(provider.sent) == 1


async def test_retryable_failure_backs_off_then_gives_up(
    sessionmaker: async_sessionmaker[AsyncSession], settings: Settings
) -> None:
    nid = await _new_notification(sessionmaker, settings)
    provider = FakeProvider(EmailError("SMTP timeout"))
    now = datetime.now(UTC)
    assert await deliver(sessionmaker, provider, settings, nid, now=now) == "pending"
    n = await _get(sessionmaker, nid)
    assert n.attempts == 1 and n.last_error == "SMTP timeout" and n.next_attempt_at is not None
    # Not due yet: the backoff is respected.
    assert await deliver(sessionmaker, provider, settings, nid, now=now) == "skipped"
    for i in range(2, MAX_ATTEMPTS + 1):
        later = now + timedelta(hours=i)
        await deliver(sessionmaker, provider, settings, nid, now=later)
    n = await _get(sessionmaker, nid)
    assert n.status == "failed" and n.attempts == MAX_ATTEMPTS


async def test_permanent_failure_fails_immediately(
    sessionmaker: async_sessionmaker[AsyncSession], settings: Settings
) -> None:
    nid = await _new_notification(sessionmaker, settings)
    provider = FakeProvider(EmailError("bad credentials", retryable=False))
    assert await deliver(sessionmaker, provider, settings, nid) == "failed"


async def test_dispatch_recovers_stuck_sending(
    sessionmaker: async_sessionmaker[AsyncSession], settings: Settings
) -> None:
    nid = await _new_notification(sessionmaker, settings)
    async with sessionmaker() as session:
        n = await session.get(Notification, nid)
        assert n is not None
        n.status = "sending"
        await session.commit()
    provider = FakeProvider()
    later = datetime.now(UTC) + timedelta(minutes=30)
    counts = await dispatch_due(sessionmaker, provider, settings, now=later, limit=100)
    assert counts.get("sent", 0) >= 1
    assert (await _get(sessionmaker, nid)).status == "sent"


def test_template_escapes_visitor_input_and_headers() -> None:
    s = Submission(
        id=7,
        kind="contact",
        name="<script>alert(1)</script>",
        email="x@example.com",
        subject="Hi\r\nBcc: victim@example.com",
        message="<b>bold</b>",
        client_hash="x",
        details={},
    )
    s.created_at = datetime(2026, 12, 9, tzinfo=UTC)
    msg = render(s, "owner@example.com", "https://example.com")
    assert "<script>" not in msg.html and "&lt;script&gt;" in msg.html
    assert "&lt;b&gt;bold&lt;/b&gt;" in msg.html
    assert "/admin/submissions/7" in msg.text
    assert "\n" not in _clean_header(msg.subject) and "\r" not in _clean_header(msg.subject)


async def test_resend_provider_payload_and_errors() -> None:
    seen: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        seen.append(request)
        if json.loads(request.content)["subject"] == "reject":
            return httpx.Response(401, json={"message": "invalid key"})
        return httpx.Response(200, json={"id": "re_123"})

    settings = Settings(email_provider="resend", resend_api_key="re_test_key")  # type: ignore[arg-type]
    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as http:
        provider = ResendProvider(settings, client=http)
        msg = EmailMessage(
            to="owner@example.com", subject="New", text="t", html="<p>t</p>", reply_to="v@x.io"
        )
        assert await provider.send(msg) == "re_123"
        body = json.loads(seen[0].content)
        assert seen[0].headers["authorization"] == "Bearer re_test_key"
        assert body["to"] == ["owner@example.com"] and body["reply_to"] == "v@x.io"
        with pytest.raises(EmailError) as err:
            await provider.send(EmailMessage(to="o@x.io", subject="reject", text="t", html="t"))
        assert err.value.retryable is False


def test_provider_selection() -> None:
    assert build_provider(Settings(email_provider="disabled")) is None
    with pytest.raises(ValueError, match="SMTP_HOST"):
        build_provider(Settings(email_provider="smtp"))


def test_blank_env_values_fall_back_to_defaults(monkeypatch: pytest.MonkeyPatch) -> None:
    for name in ("EMAIL_FROM", "SMTP_HOST", "SMTP_PORT", "SITE_URL", "RESEND_API_KEY"):
        monkeypatch.setenv(name, "")
    s = Settings()
    assert s.email_from == "Mohamed Abdrabou.ai <no-reply@localhost>"
    assert s.smtp_port == 587
    assert s.smtp_host is None and s.site_url is None and s.resend_api_key is None


def test_enabled_provider_without_credentials_is_rejected() -> None:
    with pytest.raises(ValidationError, match="SMTP_HOST"):
        Settings(email_provider="smtp")
    with pytest.raises(ValidationError, match="RESEND_API_KEY"):
        Settings(email_provider="resend")


def test_imap_delivery_check(monkeypatch: pytest.MonkeyPatch) -> None:
    """--verify searches the inbox read-only for the exact Message-ID and polls until found."""
    from app.modules.notifications import cli

    calls: list[tuple[str, ...]] = []

    class FakeImap:
        def __init__(self, host: str, port: int, timeout: float) -> None:
            assert (host, port) == ("imap.gmail.com", 993)
            self.searches = 0

        def __enter__(self) -> FakeImap:
            return self

        def __exit__(self, *exc: object) -> None:
            return None

        def login(self, user: str, password: str) -> None:
            calls.append(("login", user))

        def select(self, mailbox: str, readonly: bool) -> None:
            assert mailbox == "INBOX" and readonly is True

        def search(self, charset: object, *criteria: str) -> tuple[str, list[bytes]]:
            calls.append(criteria)
            self.searches += 1
            return "OK", [b"7" if self.searches > 1 else b""]

    monkeypatch.setattr(cli.imaplib, "IMAP4_SSL", FakeImap)
    monkeypatch.setattr(cli.time, "sleep", lambda _s: None)
    assert cli.find_in_inbox("imap.gmail.com", "me@gmail.com", "pw", "<id@x>", timeout=60)
    assert calls[0] == ("login", "me@gmail.com")
    assert calls[1] == ("HEADER", "Message-ID", '"<id@x>"')
    assert len(calls) == 3  # polled twice


async def test_inline_mode_delivers_within_the_request(
    sessionmaker: async_sessionmaker[AsyncSession], settings: Settings
) -> None:
    """Serverless hosts: notify() sends due mail itself instead of waking a background loop."""
    from app.modules.notifications.service import Dispatcher

    inline = settings.model_copy(update={"notification_inline": True})
    nid = await _new_notification(sessionmaker, inline, subject="Inline")
    dispatcher = Dispatcher(sessionmaker, inline)
    provider = FakeProvider()
    dispatcher.provider = provider
    await dispatcher.notify()
    assert (await _get(sessionmaker, nid)).status == "sent"
    assert any(m.subject.endswith("Inline") or "Inline" in m.subject for m in provider.sent)

    # A provider failure never escapes into the visitor's request.
    nid2 = await _new_notification(sessionmaker, inline, subject="Broken")
    dispatcher.provider = FakeProvider(fail=EmailError("down", retryable=True))
    await dispatcher.notify()
    assert (await _get(sessionmaker, nid2)).status == "pending"


async def test_background_mode_only_wakes_the_loop(
    sessionmaker: async_sessionmaker[AsyncSession], settings: Settings
) -> None:
    from app.modules.notifications.service import Dispatcher

    dispatcher = Dispatcher(sessionmaker, settings)
    provider = FakeProvider()
    dispatcher.provider = provider
    await dispatcher.notify()
    assert provider.sent == []
    assert dispatcher._wake.is_set()
