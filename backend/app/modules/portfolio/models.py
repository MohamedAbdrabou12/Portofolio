from __future__ import annotations

from typing import Any

from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin


class ContentDocument(Base, TimestampMixin):
    """A named, validated JSON document (profile, experience, education, skills)."""

    __tablename__ = "content_documents"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    key: Mapped[str] = mapped_column(String(40), unique=True, index=True)
    data: Mapped[dict[str, Any]] = mapped_column()
