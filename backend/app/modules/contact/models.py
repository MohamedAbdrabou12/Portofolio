from __future__ import annotations

from typing import Any

from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin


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
