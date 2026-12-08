"""Shared API schema primitives."""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field


class StrictModel(BaseModel):
    """Rejects unknown fields so content typos and unexpected input fail loudly."""

    model_config = ConfigDict(extra="forbid", frozen=False)


class Localized(StrictModel):
    """A bilingual string. Arabic is optional and falls back to English in the UI."""

    en: str = Field(min_length=1)
    ar: str | None = None


class Page[T](BaseModel):
    items: list[T]
    total: int
    page: int
    size: int
