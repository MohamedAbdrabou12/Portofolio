from __future__ import annotations

import logging
from datetime import UTC, datetime

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.modules.contact.models import Submission
from app.modules.contact.schemas import (
    CollaborationIn,
    ContactIn,
    FeedbackIn,
    SubmissionReceipt,
)
from app.modules.notifications.service import enqueue

logger = logging.getLogger("app.contact")

MIN_FILL_MS = 2500

PROJECT_TYPE_LABELS = {
    "web_app": "Web application",
    "backend_api": "Backend / API",
    "frontend": "Frontend",
    "ai_integration": "AI integration",
    "consulting": "Consulting",
    "other": "Other",
}


def looks_automated(data: ContactIn | CollaborationIn | FeedbackIn) -> bool:
    return bool(data.website) or data.elapsed_ms < MIN_FILL_MS


async def create_submission(
    session: AsyncSession,
    data: ContactIn | CollaborationIn | FeedbackIn,
    client_hash: str,
    settings: Settings,
) -> SubmissionReceipt:
    now = datetime.now(UTC)
    if looks_automated(data):
        # Bots get an indistinguishable receipt; nothing is stored.
        logger.info("submission_dropped_spam", extra={"kind": data.kind})
        return SubmissionReceipt(id=None, kind=data.kind, status="received", received_at=now)

    record = Submission(kind=data.kind, message=data.message, client_hash=client_hash)
    details: dict[str, object] = {"locale": data.locale}
    if isinstance(data, ContactIn):
        record.name, record.email, record.subject = data.name, str(data.email), data.subject
    elif isinstance(data, CollaborationIn):
        record.name, record.email = data.name, str(data.email)
        record.subject = f"Project inquiry: {PROJECT_TYPE_LABELS[data.project_type]}"
        details |= {
            "company": data.company,
            "project_type": data.project_type,
            "budget": data.budget,
            "timeline": data.timeline,
        }
    else:
        record.email = str(data.email) if data.email else None
        record.subject = "Site feedback"
        details |= {"rating": data.rating, "page": data.page}
    record.details = details

    session.add(record)
    await session.flush()  # assigns the id
    # Outbox row in the same transaction: the submission is never lost if email fails (ADR-015).
    enqueue(session, record, settings)
    await session.commit()
    logger.info("submission_stored", extra={"kind": data.kind, "submission_id": record.id})
    return SubmissionReceipt(id=record.id, kind=data.kind, status="received", received_at=now)
