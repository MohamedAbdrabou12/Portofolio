"""Notification outbox: enqueue in the submission's transaction, deliver with retries (ADR-015)."""

from __future__ import annotations

import asyncio
import contextlib
import logging
from datetime import UTC, datetime, timedelta

from sqlalchemy import or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.config import Settings
from app.modules.contact.models import Submission
from app.modules.notifications.models import Notification
from app.modules.notifications.providers import EmailError, EmailProvider, build_provider
from app.modules.notifications.templates import render

logger = logging.getLogger("app.notifications")

MAX_ATTEMPTS = 6
STALE_SENDING = timedelta(minutes=10)


def backoff(attempts: int) -> timedelta:
    """1, 2, 4, 8, 16 minutes (capped at one hour)."""
    return timedelta(minutes=min(60, 2 ** max(0, attempts - 1)))


def enqueue(session: AsyncSession, submission: Submission, settings: Settings) -> Notification:
    """Add the outbox row; committed together with the submission."""
    notification = Notification(
        channel="email", recipient=settings.notify_email_to, status="pending", attempts=0
    )
    notification.submission_id = submission.id
    session.add(notification)
    return notification


async def _claim(session: AsyncSession, notification_id: int, now: datetime) -> bool:
    """Atomically move one due notification to 'sending'. False if someone else has it."""
    result = await session.execute(
        update(Notification)
        .where(
            Notification.id == notification_id,
            Notification.status == "pending",
            or_(Notification.next_attempt_at.is_(None), Notification.next_attempt_at <= now),
        )
        .values(status="sending", attempts=Notification.attempts + 1, updated_at=now)
        .execution_options(synchronize_session=False)
    )
    await session.commit()
    return bool(result.rowcount)  # type: ignore[attr-defined]


async def deliver(
    sessionmaker: async_sessionmaker[AsyncSession],
    provider: EmailProvider,
    settings: Settings,
    notification_id: int,
    *,
    now: datetime | None = None,
) -> str:
    """Try to send one notification. Returns its resulting status."""
    now = now or datetime.now(UTC)
    async with sessionmaker() as session:
        if not await _claim(session, notification_id, now):
            return "skipped"
        notification = await session.get(Notification, notification_id)
        submission = (
            await session.get(Submission, notification.submission_id) if notification else None
        )
        if notification is None or submission is None:
            return "skipped"
        message = render(submission, notification.recipient, settings.site_url)
        try:
            message_id = await provider.send(message)
        except EmailError as exc:
            retry = exc.retryable and notification.attempts < MAX_ATTEMPTS
            notification.status = "pending" if retry else "failed"
            notification.next_attempt_at = now + backoff(notification.attempts) if retry else None
            notification.last_error = str(exc)[:500]
            notification.provider = provider.name
            logger.warning(
                "notification_failed",
                extra={
                    "notification_id": notification.id,
                    "attempts": notification.attempts,
                    "retry": retry,
                },
            )
        else:
            notification.status = "sent"
            notification.sent_at = now
            notification.provider = provider.name
            notification.provider_message_id = message_id[:200]
            notification.last_error = None
            notification.next_attempt_at = None
            logger.info("notification_sent", extra={"notification_id": notification.id})
        await session.commit()
        return notification.status


async def dispatch_due(
    sessionmaker: async_sessionmaker[AsyncSession],
    provider: EmailProvider,
    settings: Settings,
    *,
    now: datetime | None = None,
    limit: int = 20,
) -> dict[str, int]:
    """Deliver every due notification (and recover ones stuck in 'sending')."""
    now = now or datetime.now(UTC)
    async with sessionmaker() as session:
        await session.execute(
            update(Notification)
            .where(Notification.status == "sending", Notification.updated_at < now - STALE_SENDING)
            .values(status="pending", updated_at=now)
            .execution_options(synchronize_session=False)
        )
        await session.commit()
        ids = (
            await session.scalars(
                select(Notification.id)
                .where(
                    Notification.status == "pending",
                    or_(
                        Notification.next_attempt_at.is_(None), Notification.next_attempt_at <= now
                    ),
                )
                .order_by(Notification.id)
                .limit(limit)
            )
        ).all()
    counts: dict[str, int] = {}
    for notification_id in ids:
        status = await deliver(sessionmaker, provider, settings, notification_id, now=now)
        counts[status] = counts.get(status, 0) + 1
    return counts


class Dispatcher:
    """Background loop that drains the outbox. One per process; claims make it multi-worker safe."""

    def __init__(self, sessionmaker: async_sessionmaker[AsyncSession], settings: Settings) -> None:
        self._sessionmaker = sessionmaker
        self._settings = settings
        self._wake = asyncio.Event()
        self._task: asyncio.Task[None] | None = None
        try:
            self.provider = build_provider(settings)
        except ValueError as exc:
            logger.error("email_provider_misconfigured", extra={"error": str(exc)})
            self.provider = None

    @property
    def enabled(self) -> bool:
        return self.provider is not None

    def start(self) -> None:
        if self.enabled and self._task is None:
            self._task = asyncio.create_task(self._run(), name="notification-dispatcher")

    def kick(self) -> None:
        """Ask for an immediate pass (called after a new submission)."""
        self._wake.set()

    async def notify(self) -> None:
        """Deliver what is due now: inline on serverless hosts, else wake the background loop.

        Inline delivery is bounded by ``notification_inline_timeout`` and never fails the request:
        anything not sent stays pending and is retried on the next submission or admin retry.
        """
        if not self._settings.notification_inline:
            self.kick()
            return
        if self.provider is None:
            return
        try:
            await asyncio.wait_for(
                dispatch_due(self._sessionmaker, self.provider, self._settings),
                self._settings.notification_inline_timeout,
            )
        except Exception:
            logger.exception("notification_inline_error")

    async def stop(self) -> None:
        if self._task:
            self._task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await self._task
            self._task = None

    async def _run(self) -> None:
        assert self.provider is not None
        while True:
            try:
                await dispatch_due(self._sessionmaker, self.provider, self._settings)
            except Exception:
                logger.exception("notification_dispatch_error")
            self._wake.clear()
            with contextlib.suppress(TimeoutError):
                await asyncio.wait_for(self._wake.wait(), self._settings.notification_poll_seconds)
