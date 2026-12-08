from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Path, Query

from app.core.schemas import Page
from app.db.session import SessionDep
from app.modules.projects.repository import ProjectFilter
from app.modules.projects.schemas import Category, Domain, Project, ProjectFacets
from app.modules.projects.service import ProjectService

router = APIRouter(prefix="/projects", tags=["projects"])


@router.get("", response_model=Page[Project], summary="List published projects")
async def list_projects(
    session: SessionDep,
    category: Category | None = None,
    domain: Domain | None = None,
    tech: Annotated[str | None, Query(max_length=40)] = None,
    q: Annotated[str | None, Query(max_length=80, description="Free-text search (EN/AR)")] = None,
    featured: bool | None = None,
    page: Annotated[int, Query(ge=1, le=1000)] = 1,
    size: Annotated[int, Query(ge=1, le=50)] = 20,
) -> Page[Project]:
    f = ProjectFilter(category=category, domain=domain, tech=tech, q=q, featured=featured)
    return await ProjectService(session).list(f, page=page, size=size)


@router.get("/facets", response_model=ProjectFacets, summary="Filter values with counts")
async def project_facets(session: SessionDep) -> ProjectFacets:
    return await ProjectService(session).facets()


@router.get("/{slug}", response_model=Project, summary="Get one project by slug")
async def get_project(
    session: SessionDep,
    slug: Annotated[str, Path(max_length=80, pattern=r"^[a-z0-9-]+$")],
) -> Project:
    return await ProjectService(session).get(slug)
