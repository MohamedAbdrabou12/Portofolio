from __future__ import annotations

from typing import Any

from sqlalchemy import Boolean, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin


class ProjectRecord(Base, TimestampMixin):
    """A portfolio project.

    The full validated document lives in ``data``; a few columns are denormalized for
    filtering, ordering and search so queries stay portable across SQLite and PostgreSQL.
    """

    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    featured: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    category: Mapped[str] = mapped_column(String(20), index=True)
    # Pipe-delimited lowercase keys, e.g. "|fastapi|react 19|", for exact-token filtering.
    tech_keys: Mapped[str] = mapped_column(Text, default="|")
    domain_keys: Mapped[str] = mapped_column(String(200), default="|")
    # Lowercased bilingual text used by free-text search.
    search_text: Mapped[str] = mapped_column(Text, default="")
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, index=True)
    data: Mapped[dict[str, Any]] = mapped_column()
