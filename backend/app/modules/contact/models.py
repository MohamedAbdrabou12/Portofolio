from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Any

from sqlalchemy import DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.modules.admin.models import AdminNote
    from app.modules.notifications.models import Notification

# Workflow states managed in the admin dashboard; "read" is tracked separately (read_at).
SUBMISSION_STATUSES = ("new", "in_progress", "replied", "archived")


class Submission(Base, TimestampMixin):
    """A visitor submission: contact message, collaboration request or site feedback."""

    __tablename__ = "submissions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    kind: Mapped[str] = mapped_column(String(20), index=True)
    status: Mapped[str] = mapped_column(String(20), default="new", index=True)
    name: Mapped[str | None] = mapped_column(String(120))
    email: Mapped[str | None] = mapped_column(String(254))
    subject: Mapped[str | None] = mapped_column(String(160))
    message: Mapped[str] = mapped_column(Text)
    # Kind-specific structured fields (project type, budget range, rating, page, locale).
    details: Mapped[dict[str, Any]] = mapped_column(default=dict)
    # Salted HMAC of the client IP for abuse handling only; never the raw IP.
    client_hash: Mapped[str] = mapped_column(String(64), index=True)
    read_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    notes: Mapped[list[AdminNote]] = relationship(
        back_populates="submission", cascade="all, delete-orphan", order_by="AdminNote.id"
    )
    notifications: Mapped[list[Notification]] = relationship(
        cascade="all, delete-orphan", order_by="Notification.id"
    )
