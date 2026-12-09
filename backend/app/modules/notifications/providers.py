"""Email providers behind one small interface (ADR-015). Credentials come only from settings."""

from __future__ import annotations

import asyncio
import smtplib
import ssl
from dataclasses import dataclass
from email.message import EmailMessage as MimeMessage
from email.utils import make_msgid
from typing import Protocol

import httpx

from app.core.config import Settings


@dataclass(frozen=True)
class EmailMessage:
    to: str
    subject: str
    text: str
    html: str
    reply_to: str | None = None


class EmailError(Exception):
    """Delivery failed. ``retryable`` is False for errors a retry cannot fix (bad credentials)."""

    def __init__(self, message: str, *, retryable: bool = True) -> None:
        super().__init__(message)
        self.retryable = retryable


class EmailProvider(Protocol):
    name: str

    async def send(self, message: EmailMessage) -> str:
        """Send and return the provider's message id."""
        ...


def _clean_header(value: str) -> str:
    # Header injection guard: no CR/LF in any header value.
    return " ".join(value.replace("\r", " ").replace("\n", " ").split())


class SmtpProvider:
    name = "smtp"

    def __init__(self, settings: Settings) -> None:
        if not settings.smtp_host:
            raise ValueError("SMTP_HOST is required for EMAIL_PROVIDER=smtp")
        self._s = settings

    def _send_sync(self, message: EmailMessage) -> str:
        s = self._s
        mime = MimeMessage()
        mime["From"] = _clean_header(s.email_from)
        mime["To"] = _clean_header(message.to)
        mime["Subject"] = _clean_header(message.subject)
        if message.reply_to:
            mime["Reply-To"] = _clean_header(message.reply_to)
        msg_id = make_msgid(domain="mohamed.ai.local")
        mime["Message-ID"] = msg_id
        mime.set_content(message.text)
        mime.add_alternative(message.html, subtype="html")
        context = ssl.create_default_context()
        password = s.smtp_password.get_secret_value() if s.smtp_password else None
        try:
            smtp: smtplib.SMTP = (
                smtplib.SMTP_SSL(s.smtp_host or "", s.smtp_port, context=context, timeout=20)
                if s.smtp_ssl
                else smtplib.SMTP(s.smtp_host or "", s.smtp_port, timeout=20)
            )
            with smtp:
                if s.smtp_starttls and not s.smtp_ssl:
                    smtp.starttls(context=context)
                if s.smtp_username and password:
                    smtp.login(s.smtp_username, password)
                smtp.send_message(mime)
        except smtplib.SMTPAuthenticationError as exc:
            raise EmailError(
                f"SMTP authentication failed ({exc.smtp_code})", retryable=False
            ) from exc
        except (smtplib.SMTPException, OSError) as exc:
            raise EmailError(f"SMTP error: {type(exc).__name__}: {exc}") from exc
        return msg_id

    async def send(self, message: EmailMessage) -> str:
        return await asyncio.to_thread(self._send_sync, message)


class ResendProvider:
    name = "resend"
    endpoint = "https://api.resend.com/emails"

    def __init__(self, settings: Settings, client: httpx.AsyncClient | None = None) -> None:
        if not settings.resend_api_key:
            raise ValueError("RESEND_API_KEY is required for EMAIL_PROVIDER=resend")
        self._key = settings.resend_api_key.get_secret_value()
        self._from = settings.email_from
        self._client = client

    async def send(self, message: EmailMessage) -> str:
        payload: dict[str, object] = {
            "from": self._from,
            "to": [message.to],
            "subject": _clean_header(message.subject),
            "text": message.text,
            "html": message.html,
        }
        if message.reply_to:
            payload["reply_to"] = message.reply_to
        headers = {"Authorization": f"Bearer {self._key}"}
        client = self._client or httpx.AsyncClient(timeout=20)
        try:
            response = await client.post(self.endpoint, json=payload, headers=headers)
        except httpx.HTTPError as exc:
            raise EmailError(f"Resend request failed: {type(exc).__name__}") from exc
        finally:
            if self._client is None:
                await client.aclose()
        if response.status_code in (401, 403, 422):
            raise EmailError(
                f"Resend rejected the request ({response.status_code})", retryable=False
            )
        if response.status_code >= 400:
            raise EmailError(f"Resend error ({response.status_code})")
        data = response.json()
        return str(data.get("id", ""))


def build_provider(settings: Settings) -> EmailProvider | None:
    """The configured provider, or None when email is disabled or misconfigured."""
    if settings.email_provider == "smtp":
        return SmtpProvider(settings)
    if settings.email_provider == "resend":
        return ResendProvider(settings)
    return None
