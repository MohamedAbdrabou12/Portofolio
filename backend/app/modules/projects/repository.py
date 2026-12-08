"""Data access for projects.

All filters are parameterized; LIKE wildcards in user input are escaped.
"""

from __future__ import annotations

from dataclasses import dataclass

from sqlalchemy import Select, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.projects.models import ProjectRecord


def _escape_like(value: str) -> str:
    return value.replace("\\", "\\\\").replace("%", r"\%").replace("_", r"\_")


@dataclass(frozen=True, slots=True)
class ProjectFilter:
    category: str | None = None
    domain: str | None = None
    tech: str | None = None
    q: str | None = None
    featured: bool | None = None


class ProjectRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    def _filtered(self, f: ProjectFilter) -> Select[ProjectRecord]:
        stmt = select(ProjectRecord).where(ProjectRecord.is_published.is_(True))
        if f.category:
            stmt = stmt.where(ProjectRecord.category == f.category)
        if f.featured is not None:
            stmt = stmt.where(ProjectRecord.featured.is_(f.featured))
        if f.domain:
            token = f"%|{_escape_like(f.domain.lower())}|%"
            stmt = stmt.where(ProjectRecord.domain_keys.like(token, escape="\\"))
        if f.tech:
            token = f"%|{_escape_like(f.tech.lower())}|%"
            stmt = stmt.where(ProjectRecord.tech_keys.like(token, escape="\\"))
        if f.q:
            for term in f.q.lower().split()[:8]:
                stmt = stmt.where(
                    ProjectRecord.search_text.like(f"%{_escape_like(term)}%", escape="\\")
                )
        return stmt

    async def search(
        self, f: ProjectFilter, *, offset: int, limit: int
    ) -> tuple[list[ProjectRecord], int]:
        base = self._filtered(f)
        total = await self.session.scalar(select(func.count()).select_from(base.subquery()))
        rows = await self.session.scalars(
            base.order_by(ProjectRecord.sort_order, ProjectRecord.id).offset(offset).limit(limit)
        )
        return list(rows), int(total or 0)

    async def all_published(self) -> list[ProjectRecord]:
        rows = await self.session.scalars(
            self._filtered(ProjectFilter()).order_by(ProjectRecord.sort_order)
        )
        return list(rows)

    async def get_by_slug(self, slug: str) -> ProjectRecord | None:
        return await self.session.scalar(
            select(ProjectRecord).where(
                ProjectRecord.slug == slug, ProjectRecord.is_published.is_(True)
            )
        )

    async def get_any_by_slug(self, slug: str) -> ProjectRecord | None:
        return await self.session.scalar(select(ProjectRecord).where(ProjectRecord.slug == slug))

    def add(self, record: ProjectRecord) -> None:
        self.session.add(record)
