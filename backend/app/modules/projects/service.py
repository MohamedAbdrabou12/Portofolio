"""Project business logic: mapping content documents to records, search and facets."""

from __future__ import annotations

from collections import Counter

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import NotFoundError
from app.core.schemas import Page
from app.modules.projects.models import ProjectRecord
from app.modules.projects.repository import ProjectFilter, ProjectRepository
from app.modules.projects.schemas import FacetCount, Project, ProjectFacets


def _keys(values: list[str]) -> str:
    return "|" + "|".join(v.lower() for v in values) + "|"


def _search_text(p: Project) -> str:
    parts: list[str] = [p.slug, *p.stack, *p.domains]
    for loc in (p.title, p.tagline, p.summary, p.role):
        parts.append(loc.en)
        if loc.ar:
            parts.append(loc.ar)
    return " ".join(parts).lower()


def apply_to_record(record: ProjectRecord, p: Project) -> ProjectRecord:
    record.slug = p.slug
    record.sort_order = p.order
    record.featured = p.featured
    record.category = p.category
    record.tech_keys = _keys(p.stack)
    record.domain_keys = _keys(list(p.domains))
    record.search_text = _search_text(p)
    record.data = p.model_dump(mode="json")
    return record


class ProjectService:
    def __init__(self, session: AsyncSession) -> None:
        self.repo = ProjectRepository(session)

    async def list(self, f: ProjectFilter, *, page: int, size: int) -> Page[Project]:
        rows, total = await self.repo.search(f, offset=(page - 1) * size, limit=size)
        return Page[Project](
            items=[Project.model_validate(r.data) for r in rows], total=total, page=page, size=size
        )

    async def get(self, slug: str) -> Project:
        record = await self.repo.get_by_slug(slug)
        if record is None:
            raise NotFoundError("Project not found", details={"slug": slug})
        return Project.model_validate(record.data)

    async def facets(self) -> ProjectFacets:
        projects = [Project.model_validate(r.data) for r in await self.repo.all_published()]
        cats: Counter[str] = Counter(p.category for p in projects)
        doms: Counter[str] = Counter(d for p in projects for d in p.domains)
        techs: Counter[str] = Counter(t for p in projects for t in p.stack)

        def ordered(c: Counter[str]) -> list[FacetCount]:
            return [
                FacetCount(value=k, count=v)
                for k, v in sorted(c.items(), key=lambda i: (-i[1], i[0]))
            ]

        return ProjectFacets(
            categories=ordered(cats), domains=ordered(doms), technologies=ordered(techs)
        )
