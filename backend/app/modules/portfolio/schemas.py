"""Schemas for profile, experience, education and skills content documents."""

from __future__ import annotations

import re
from typing import Literal

from pydantic import EmailStr, Field, HttpUrl, field_validator

from app.core.schemas import Localized, StrictModel

_DATE = re.compile(r"^\d{4}(-(0[1-9]|1[0-2]))?$")


def _check_date(v: str | None) -> str | None:
    if v is not None and not _DATE.match(v):
        raise ValueError("expected YYYY or YYYY-MM")
    return v


class LanguageSkill(StrictModel):
    name: Localized
    level: Localized


class Contact(StrictModel):
    email: EmailStr
    phone: str = Field(pattern=r"^\+971\d{8,9}$")  # UAE number only: never the private one
    phoneDisplay: str
    whatsapp: HttpUrl
    linkedin: HttpUrl
    github: HttpUrl
    repository: HttpUrl


class Profile(StrictModel):
    name: Localized
    fullName: Localized
    title: Localized
    roles: list[Localized]
    tagline: Localized
    summary: Localized
    location: Localized
    availability: Localized
    languages: list[LanguageSkill]
    contact: Contact
    cv: str
    photo: str


class Experience(StrictModel):
    id: str
    order: int
    title: Localized
    org: Localized
    context: Localized | None
    location: Localized
    employment: Localized
    start: str
    end: str | None
    projectSlug: str | None
    highlights: list[Localized]
    stack: list[str]

    @field_validator("start", "end")
    @classmethod
    def _dates(cls, v: str | None) -> str | None:
        return _check_date(v)


class ExperienceFile(StrictModel):
    experience: list[Experience]


class Certificate(StrictModel):
    image: str
    widths: list[int]
    width: int
    height: int


class Education(StrictModel):
    id: str
    order: int
    kind: Literal["degree", "training"]
    program: Localized
    institution: Localized
    location: Localized | None
    start: str
    end: str | None
    highlights: list[Localized]
    certificate: Certificate | None

    @field_validator("start", "end")
    @classmethod
    def _dates(cls, v: str | None) -> str | None:
        return _check_date(v)


class EducationFile(StrictModel):
    education: list[Education]


class Skill(StrictModel):
    name: str
    usage: Localized
    level: Literal["training", "practice", "production"] | None = None


class SkillCategory(StrictModel):
    id: str
    title: Localized
    summary: Localized
    skills: list[Skill]


class SkillsFile(StrictModel):
    categories: list[SkillCategory]
