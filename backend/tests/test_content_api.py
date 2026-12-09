from __future__ import annotations

import json

import pytest
from httpx import AsyncClient
from pydantic import ValidationError

from app.core.config import Settings
from app.db.seed import load_content, seed
from app.modules.projects.schemas import ProjectsFile


def test_content_files_are_valid(settings: Settings) -> None:
    documents, projects = load_content(settings.content_dir)
    assert set(documents) == {"profile", "experience", "education", "skills"}
    assert len(projects.projects) >= 6


def test_content_rejects_unknown_fields(settings: Settings) -> None:
    raw = json.loads((settings.content_dir / "projects.json").read_text(encoding="utf-8"))
    raw["projects"][0]["revenue"] = "1M"  # invented field must not slip through
    with pytest.raises(ValidationError):
        ProjectsFile.model_validate(raw)


async def test_profile_exposes_only_public_contact(client: AsyncClient) -> None:
    r = await client.get("/api/v1/profile")
    assert r.status_code == 200
    body = r.json()
    assert body["contact"]["phone"] == "+971551612360"
    assert "+20" not in r.text and "201006641942" not in r.text


async def test_experience_education_skills(client: AsyncClient) -> None:
    exp = (await client.get("/api/v1/experience")).json()["experience"]
    assert [e["id"] for e in exp] == ["freelance-itkan", "orange-it-support"]
    edu = (await client.get("/api/v1/education")).json()["education"]
    assert {e["id"] for e in edu} == {"iti", "route", "helwan"}
    skills = (await client.get("/api/v1/skills")).json()["categories"]
    assert all(s["usage"]["en"] for c in skills for s in c["skills"])


async def test_projects_list_ordered_and_paginated(client: AsyncClient) -> None:
    r = await client.get("/api/v1/projects")
    body = r.json()
    assert body["total"] == 9
    assert body["items"][0]["slug"] == "itkan-academy"
    page2 = (await client.get("/api/v1/projects", params={"size": 3, "page": 2})).json()
    assert page2["page"] == 2 and len(page2["items"]) == 3
    assert page2["items"][0]["slug"] == body["items"][3]["slug"]


MAIN = {"itkan-academy", "lumora", "dar-el-rahman", "book-nook", "learning-journey"}


@pytest.mark.parametrize(
    ("params", "expected"),
    [
        ({"category": "main"}, MAIN),
        ({"tech": "FastAPI"}, {"itkan-academy", "lumora", "book-nook"}),
        (
            {"domain": "auth", "category": "main"},
            MAIN,
        ),
        ({"q": "quran"}, {"itkan-academy", "dar-el-rahman"}),
        ({"q": "القرآن"}, {"itkan-academy", "dar-el-rahman"}),
        ({"q": "quran celery"}, {"itkan-academy"}),
        ({"featured": "true"}, MAIN),
        ({"q": "100%"}, set()),
        ({"q": "_"}, set()),
    ],
)
async def test_project_filters(
    client: AsyncClient, params: dict[str, str], expected: set[str]
) -> None:
    r = await client.get("/api/v1/projects", params=params)
    assert r.status_code == 200, r.text
    assert {p["slug"] for p in r.json()["items"]} == expected


async def test_project_filter_validation(client: AsyncClient) -> None:
    r = await client.get("/api/v1/projects", params={"category": "secret"})
    assert r.status_code == 422
    assert r.json()["error"]["code"] == "validation_error"
    r = await client.get("/api/v1/projects", params={"size": 500})
    assert r.status_code == 422


async def test_project_detail_and_404(client: AsyncClient) -> None:
    r = await client.get("/api/v1/projects/itkan-academy")
    assert r.status_code == 200
    assert r.json()["teamSize"] == 5
    missing = await client.get("/api/v1/projects/nope")
    assert missing.status_code == 404
    assert missing.json()["error"] == {
        "code": "not_found",
        "message": "Project not found",
        "details": {"slug": "nope"},
    }
    assert (await client.get("/api/v1/projects/Bad_Slug!")).status_code == 422


async def test_attribution_rules(client: AsyncClient) -> None:
    """Truthfulness guards from docs/USER_PROFILE.md."""
    book = (await client.get("/api/v1/projects/book-nook")).json()
    contributions = " ".join(c["en"] for c in book["contributions"]).lower()
    assert "recommend" not in contributions  # the AI recommendation feature is not Mohamed's
    assert book["links"]["repo"]["url"].startswith("https://github.com/Naira98/")
    assert "E-library" not in (await client.get("/api/v1/projects")).text


async def test_in_progress_project_is_not_presented_as_finished(client: AsyncClient) -> None:
    lumora = (await client.get("/api/v1/projects/lumora")).json()
    assert lumora["status"] == "in_progress"
    assert lumora["kind"] == "client"  # owner decision, P004 §3
    assert lumora["period"]["end"] is None
    assert lumora["links"].get("live") is None  # not deployed: no demo link
    assert lumora["cover"] is None and lumora["gaps"]  # no screenshots; gaps are stated
    assert "Claude Code" in lumora["stack"]


async def test_covers_are_real_screenshots_of_live_demos(client: AsyncClient) -> None:
    items = (await client.get("/api/v1/projects", params={"size": 50})).json()["items"]
    for p in items:
        if p["cover"]:
            assert p["cover"]["source"] == "live_demo" and p["links"]["live"], p["slug"]


async def test_facets(client: AsyncClient) -> None:
    f = (await client.get("/api/v1/projects/facets")).json()
    cats = {c["value"]: c["count"] for c in f["categories"]}
    assert cats == {"main": 5, "supporting": 2, "training": 2}
    techs = {t["value"]: t["count"] for t in f["technologies"]}
    assert techs["FastAPI"] == 3


async def test_seed_is_idempotent_and_sync_overwrites(
    client: AsyncClient, settings: Settings
) -> None:
    db = client._transport.app.state.db  # type: ignore[attr-defined]
    async with db.sessionmaker() as session:
        stats = await seed(session, settings.content_dir)
    assert stats["inserted"] == 0 and stats["updated"] == 0
    async with db.sessionmaker() as session:
        stats = await seed(session, settings.content_dir, sync=True)
    assert stats["updated"] == 9


def test_confirmed_dates_and_verified_claims(settings: Settings) -> None:
    """Owner-confirmed dates (P005 §1) and repository-verified claims must not regress."""
    education = json.loads((settings.content_dir / "education.json").read_text(encoding="utf-8"))
    dates = {e["id"]: (e["start"], e["end"]) for e in education["education"]}
    assert dates["iti"] == ("2025-03", "2025-07")  # certificate: Mar 2 - Jul 25, 2025
    assert dates["route"] == ("2023-10", "2024-01")

    raw = json.loads((settings.content_dir / "projects.json").read_text(encoding="utf-8"))
    projects = {p["slug"]: p for p in raw["projects"]}
    lj = json.dumps(projects["learning-journey"], ensure_ascii=False)
    assert "Zod" in lj  # owner-confirmed (REFERENCE_INVENTORY C5, P007)
    assert "shared Zod" not in lj  # the shared /schemas folder holds plain TypeScript types
    book = projects["book-nook"]
    assert "refactored the cart and checkout UI" in book["summary"]["en"]  # C6
    assert not any("recommend" in c["en"].lower() for c in book["contributions"])
    dar = projects["dar-el-rahman"]
    assert dar["gaps"], "CV-only backend claims must stay labelled as not publicly verifiable"
