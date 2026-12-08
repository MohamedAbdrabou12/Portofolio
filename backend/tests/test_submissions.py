from __future__ import annotations

from typing import Any

import pytest
from httpx import AsyncClient
from sqlalchemy import func, select

from app.core.config import Settings
from app.core.ratelimit import MemoryStore, client_ip
from app.modules.contact.models import Submission

HUMAN = {"elapsed_ms": 8000, "website": ""}


def contact(**over: Any) -> dict[str, Any]:
    return {
        "kind": "contact",
        "name": "Sara Ahmed",
        "email": "sara@example.com",
        "subject": "Backend role",
        "message": "Hello Mohamed, we would like to talk about a FastAPI role.",
        **HUMAN,
        **over,
    }


@pytest.fixture(autouse=True)
def fresh_limits(client: AsyncClient) -> None:
    client._transport.app.state.ratelimit_store = MemoryStore()  # type: ignore[attr-defined]


async def count(client: AsyncClient, **where: str) -> int:
    db = client._transport.app.state.db  # type: ignore[attr-defined]
    async with db.sessionmaker() as s:
        stmt = select(func.count()).select_from(Submission)
        for k, v in where.items():
            stmt = stmt.where(getattr(Submission, k) == v)
        return int(await s.scalar(stmt) or 0)


async def test_contact_is_stored_without_raw_ip(client: AsyncClient) -> None:
    before = await count(client, kind="contact")
    r = await client.post("/api/v1/submissions", json=contact())
    assert r.status_code == 201, r.text
    body = r.json()
    assert body["status"] == "received" and isinstance(body["id"], int)
    assert await count(client, kind="contact") == before + 1
    db = client._transport.app.state.db  # type: ignore[attr-defined]
    async with db.sessionmaker() as s:
        row = await s.get(Submission, body["id"])
    assert row is not None and row.email == "sara@example.com"
    assert len(row.client_hash) == 32 and "127.0.0.1" not in row.client_hash


async def test_collaboration_and_feedback(client: AsyncClient) -> None:
    collab = {
        "kind": "collaboration",
        "name": "Omar",
        "email": "omar@example.com",
        "project_type": "backend_api",
        "budget": "5k_15k",
        "timeline": "1_3m",
        "message": "We need a FastAPI service with RBAC for our clinic.",
        **HUMAN,
    }
    r = await client.post("/api/v1/submissions", json=collab)
    assert r.status_code == 201
    fb = {
        "kind": "feedback",
        "rating": 5,
        "message": "Great case studies, very clear.",
        "page": "/projects",
        **HUMAN,
    }
    r = await client.post("/api/v1/submissions", json=fb)
    assert r.status_code == 201


@pytest.mark.parametrize(
    "payload",
    [
        contact(email="not-an-email"),
        contact(message="short"),
        contact(name=""),
        contact(kind="admin"),
        contact(extra_field="x"),
        contact(name="Bad\x00Name"),
        {"kind": "feedback", "message": "ok ok ok ok", "rating": 9, **HUMAN},
        {"kind": "feedback", "message": "ok ok ok ok", "page": "https://evil.example", **HUMAN},
    ],
)
async def test_validation_rejects_bad_input(client: AsyncClient, payload: dict[str, Any]) -> None:
    r = await client.post("/api/v1/submissions", json=payload)
    assert r.status_code == 422
    assert r.json()["error"]["code"] == "validation_error"


@pytest.mark.parametrize("spam", [{"website": "http://spam.example"}, {"elapsed_ms": 300}])
async def test_spam_gets_receipt_but_is_not_stored(
    client: AsyncClient, spam: dict[str, Any]
) -> None:
    before = await count(client)
    r = await client.post("/api/v1/submissions", json=contact(**spam))
    assert r.status_code == 201 and r.json()["id"] is None
    assert await count(client) == before


async def test_rate_limit_per_client(client: AsyncClient) -> None:
    codes = [
        (await client.post("/api/v1/submissions", json=contact())).status_code for _ in range(6)
    ]
    assert codes[:5] == [201] * 5
    assert codes[5] == 429
    r = await client.post("/api/v1/submissions", json=contact())
    assert r.json()["error"]["code"] == "rate_limited"
    assert int(r.headers["retry-after"]) > 0


def test_client_ip_trusts_only_configured_proxies() -> None:
    class Req:
        def __init__(self, xff: str) -> None:
            self.headers = {"x-forwarded-for": xff}
            self.client = type("C", (), {"host": "10.0.0.2"})()

    spoofed = Req("6.6.6.6, 1.2.3.4")  # visitor-controlled left part, proxy-appended right part
    assert client_ip(spoofed, 0) == "10.0.0.2"  # type: ignore[arg-type]
    assert client_ip(spoofed, 1) == "1.2.3.4"  # type: ignore[arg-type]


def test_settings_fixture_has_no_redis(settings: Settings) -> None:
    assert settings.redis_url is None


def test_message_max_length_schema() -> None:
    from pydantic import TypeAdapter, ValidationError

    from app.modules.contact.schemas import SubmissionIn

    with pytest.raises(ValidationError):
        TypeAdapter(SubmissionIn).validate_python(contact(message="x" * 5001))


async def test_oversized_body_is_rejected_before_validation(client: AsyncClient) -> None:
    r = await client.post("/api/v1/submissions", json=contact(message="x" * 5001))
    assert r.status_code == 413
