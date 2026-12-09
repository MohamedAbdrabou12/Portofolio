"""Project content schemas (validated from content/projects.json and served by the API)."""

from __future__ import annotations

import re
from typing import Literal

from pydantic import Field, HttpUrl, field_validator

from app.core.schemas import Localized, StrictModel

Category = Literal["main", "supporting", "training"]
Kind = Literal["client", "team", "personal", "training"]
Domain = Literal["backend", "frontend", "auth", "database", "devops", "ai"]
Status = Literal["in_progress", "completed"]

_MONTH = re.compile(r"^\d{4}-(0[1-9]|1[0-2])$")
_SLUG = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
_COVER_BASE = re.compile(r"^/assets/img/projects/[a-z0-9]+(-[a-z0-9]+)*$")


class Period(StrictModel):
    start: str
    end: str | None = None

    @field_validator("start", "end")
    @classmethod
    def _month(cls, v: str | None) -> str | None:
        if v is not None and not _MONTH.match(v):
            raise ValueError("expected YYYY-MM")
        return v


class Layer(StrictModel):
    name: str
    items: list[str]


class Architecture(StrictModel):
    summary: Localized
    layers: list[Layer] = []


class EngineeringNote(StrictModel):
    title: Localized
    body: Localized


class RepoLink(StrictModel):
    url: HttpUrl
    label: Localized


class Cover(StrictModel):
    """A real screenshot, stored as ``{base}-{width}.{avif,webp}``.

    Produced by frontend/scripts/project-screenshots.mjs.
    """

    base: str
    widths: list[int] = Field(min_length=1)
    width: int = Field(ge=1)
    height: int = Field(ge=1)
    alt: Localized
    # Where the image comes from, shown as a caption so visitors know it is real.
    source: Literal["live_demo"]

    @field_validator("base")
    @classmethod
    def _base(cls, v: str) -> str:
        if not _COVER_BASE.match(v):
            raise ValueError("cover base must be /assets/img/projects/<kebab-name>")
        return v


class Links(StrictModel):
    repo: RepoLink | None = None
    frontendRepo: RepoLink | None = None
    live: HttpUrl | None = None


class Project(StrictModel):
    slug: str
    order: int
    featured: bool
    category: Category
    kind: Kind
    # Only set when it is known; "in_progress" projects must never be presented as finished.
    status: Status | None = None
    title: Localized
    tagline: Localized
    period: Period | None
    teamSize: int | None = Field(default=None, ge=1)
    role: Localized
    summary: Localized
    problem: Localized | None
    objectives: list[Localized]
    stack: list[str] = Field(min_length=1)
    domains: list[Domain]
    architecture: Architecture | None
    contributions: list[Localized] = Field(min_length=1)
    teamContext: Localized | None
    engineering: list[EngineeringNote]
    links: Links
    evidence: Localized | None
    caseStudy: bool
    cover: Cover | None = None
    # Known information gaps, kept visible instead of inventing details.
    gaps: list[Localized] = []

    @field_validator("slug")
    @classmethod
    def _slug(cls, v: str) -> str:
        if not _SLUG.match(v):
            raise ValueError("slug must be kebab-case")
        return v


class ProjectsFile(StrictModel):
    projects: list[Project]

    @field_validator("projects")
    @classmethod
    def _unique(cls, v: list[Project]) -> list[Project]:
        slugs = [p.slug for p in v]
        if len(slugs) != len(set(slugs)):
            raise ValueError("duplicate project slugs")
        return v


class FacetCount(StrictModel):
    value: str
    count: int


class ProjectFacets(StrictModel):
    categories: list[FacetCount]
    domains: list[FacetCount]
    technologies: list[FacetCount]
