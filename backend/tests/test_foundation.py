from __future__ import annotations

import pytest
from httpx import AsyncClient
from pydantic import ValidationError
from sqlalchemy.engine import make_url

from app.core.config import Settings


async def test_health_ok(client: AsyncClient) -> None:
    r = await client.get("/api/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok"
    assert body["database"] == "ok"
    assert body["environment"] == "test"


async def test_security_headers_and_request_id(client: AsyncClient) -> None:
    r = await client.get("/api/health")
    assert r.headers["x-content-type-options"] == "nosniff"
    assert r.headers["x-frame-options"] == "DENY"
    assert "default-src 'none'" in r.headers["content-security-policy"]
    assert len(r.headers["x-request-id"]) >= 8


async def test_request_id_is_propagated_when_safe(client: AsyncClient) -> None:
    r = await client.get("/api/health", headers={"X-Request-ID": "abc12345def"})
    assert r.headers["x-request-id"] == "abc12345def"
    r = await client.get("/api/health", headers={"X-Request-ID": "bad id\nwith injection"})
    assert r.headers["x-request-id"] != "bad id\nwith injection"


async def test_unknown_route_uses_error_envelope(client: AsyncClient) -> None:
    r = await client.get("/api/v1/does-not-exist")
    assert r.status_code == 404
    assert r.json()["error"]["code"] == "not_found"


async def test_body_limit_declared(client: AsyncClient) -> None:
    r = await client.post("/api/v1/anything", content=b"x" * 4096)
    assert r.status_code == 413
    assert r.json()["error"]["code"] == "payload_too_large"


async def test_body_limit_streamed(client: AsyncClient) -> None:
    async def gen():  # no Content-Length → chunked
        for _ in range(8):
            yield b"x" * 512

    r = await client.post("/api/v1/anything", content=gen())
    assert r.status_code == 413


async def test_cors_allows_only_configured_origins(client: AsyncClient) -> None:
    ok = await client.get("/api/health", headers={"Origin": "http://localhost:5173"})
    assert ok.headers.get("access-control-allow-origin") == "http://localhost:5173"
    bad = await client.get("/api/health", headers={"Origin": "https://evil.example"})
    assert "access-control-allow-origin" not in bad.headers


def test_production_rejects_insecure_defaults() -> None:
    with pytest.raises(ValidationError):
        Settings(environment="production", database_url="postgresql+asyncpg://u:p@db/x")
    with pytest.raises(ValidationError):
        Settings(
            environment="production",
            jwt_secret="x" * 40,
            ip_hash_salt="y" * 40,
            database_url="sqlite+aiosqlite:///prod.db",
        )
    ok = Settings(
        environment="production",
        jwt_secret="x" * 40,
        ip_hash_salt="y" * 40,
        database_url="postgresql+asyncpg://u:p@db/x",
    )
    assert ok.is_production


def test_cors_origins_parse_from_comma_string() -> None:
    s = Settings(cors_origins="https://a.example, https://b.example")  # type: ignore[arg-type]
    assert s.cors_origins == ["https://a.example", "https://b.example"]


def test_database_url_is_composed_from_parts_with_escaping() -> None:
    s = Settings(
        database_host="localhost",
        database_port=5432,
        database_name="Portofoilo",
        database_user="postgres",
        database_password="p@ss:w/rd#1",  # type: ignore[arg-type]
    )
    url = make_url(s.database_url)
    assert url.drivername == "postgresql+asyncpg"
    assert (url.host, url.port, url.database, url.username) == (
        "localhost",
        5432,
        "Portofoilo",
        "postgres",
    )
    assert url.password == "p@ss:w/rd#1"
    assert "p@ss" not in s.database_url_safe


def test_explicit_database_url_wins_over_parts() -> None:
    s = Settings(database_url="sqlite+aiosqlite:///x.db", database_host="localhost")
    assert s.database_url == "sqlite+aiosqlite:///x.db"


async def test_startup_survives_a_concurrent_seed(
    settings: Settings, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Two workers seeding a fresh database at once must not crash the loser (CI regression)."""
    from sqlalchemy.exc import IntegrityError

    import app.main as main_module

    async def racing_seed(*_: object, **__: object) -> None:
        raise IntegrityError("INSERT", {}, Exception("duplicate key"))

    monkeypatch.setattr(main_module, "seed", racing_seed)
    app = main_module.create_app(settings)
    async with app.router.lifespan_context(app):
        assert app.state.db is not None
