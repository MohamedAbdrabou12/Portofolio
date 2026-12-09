"""Notification operations from the command line.

    python -m app.modules.notifications.cli test-email [--to ADDRESS]
    python -m app.modules.notifications.cli status
    python -m app.modules.notifications.cli dispatch

``test-email`` sends one real message through the configured provider and reports the outcome.
It is the only accepted proof that email delivery works (P003 §4). Secrets are never printed.
"""

from __future__ import annotations

import argparse
import asyncio
import sys
from datetime import UTC, datetime

from sqlalchemy import func, select

import app.db.models  # noqa: F401  (registers every mapper before queries run)
from app.core.config import Settings, get_settings
from app.db.session import Database
from app.modules.notifications.models import Notification
from app.modules.notifications.providers import EmailError, EmailMessage, build_provider
from app.modules.notifications.service import dispatch_due


def _describe(settings: Settings) -> str:
    if settings.email_provider == "smtp":
        return (
            f"smtp {settings.smtp_host}:{settings.smtp_port} as {settings.smtp_username or '-'}"
            f" (password {'set' if settings.smtp_password else 'missing'})"
        )
    if settings.email_provider == "resend":
        return f"resend (api key {'set' if settings.resend_api_key else 'missing'})"
    return "disabled"


async def _test_email(settings: Settings, to: str) -> int:
    print(f"Provider: {_describe(settings)}")
    provider = build_provider(settings)
    if provider is None:
        print("EMAIL_PROVIDER is disabled. Run backend/scripts/set-email-credentials.ps1 first.")
        return 2
    now = datetime.now(UTC).strftime("%Y-%m-%d %H:%M:%S UTC")
    message = EmailMessage(
        to=to,
        subject="MOHAMED.AI: test notification",
        text=f"This is a delivery test from MOHAMED.AI, sent at {now}.\n",
        html=f"<p>This is a delivery test from <strong>MOHAMED.AI</strong>, sent at {now}.</p>",
    )
    try:
        message_id = await provider.send(message)
    except EmailError as exc:
        print(f"FAILED ({'retryable' if exc.retryable else 'permanent'}): {exc}")
        return 1
    print(f"Accepted by the provider for {to} (message id {message_id}).")
    print("Delivery is verified only once it arrives in the inbox: check it now.")
    return 0


async def _status(settings: Settings) -> int:
    db = Database(settings)
    try:
        async with db.sessionmaker() as session:
            rows = await session.execute(
                select(Notification.status, func.count()).group_by(Notification.status)
            )
            counts = {status: n for status, n in rows.all()}
    finally:
        await db.dispose()
    print(f"Provider: {_describe(settings)}")
    print("Notifications:", ", ".join(f"{k}={v}" for k, v in sorted(counts.items())) or "none")
    return 0


async def _dispatch(settings: Settings) -> int:
    provider = build_provider(settings)
    if provider is None:
        print("EMAIL_PROVIDER is disabled; nothing to dispatch.")
        return 2
    db = Database(settings)
    try:
        sent = await dispatch_due(db.sessionmaker, provider, settings)
    finally:
        await db.dispose()
    print(f"Processed {sent} due notification(s).")
    return 0


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m app.modules.notifications.cli")
    sub = parser.add_subparsers(dest="command", required=True)
    test = sub.add_parser("test-email", help="send one real test email")
    test.add_argument("--to", help="recipient (default: NOTIFY_EMAIL_TO)")
    sub.add_parser("status", help="count notifications by status")
    sub.add_parser("dispatch", help="deliver due notifications once, then exit")
    args = parser.parse_args()
    settings = get_settings()
    if args.command == "test-email":
        code = asyncio.run(_test_email(settings, args.to or settings.notify_email_to))
    elif args.command == "status":
        code = asyncio.run(_status(settings))
    else:
        code = asyncio.run(_dispatch(settings))
    sys.exit(code)


if __name__ == "__main__":
    main()
