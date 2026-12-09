"""Free-hosting support: Neon URLs, the database-free liveness probe and the proxy gate."""

from __future__ import annotations

from pathlib import Path

import pytest
from httpx import ASGITransport, AsyncClient
from starlette.requests import Request

from app.core.config import Settings
from app.core.ratelimit import client_ip
from app.main import create_app


@pytest.mark.parametrize(
    ("given", "expected"),
    [
        (
            "postgresql://u:p%40w@ep-x.neon.tech/db?sslmode=require&channel_binding=require",
            "postgresql+asyncpg://u:p%40w@ep-x.neon.tech/db?ssl=require",
        ),
        ("postgres://u:p@h:5432/db", "postgresql+asyncpg://u:p@h:5432/db"),
        ("postgresql+asyncpg://u:p@h/db", "postgresql+asyncpg://u:p@h/db"),
        ("sqlite+aiosqlite:///x.db", "sqlite+aiosqlite:///x.db"),
    ],
)
def test_hosted_database_urls_are_normalised(given: str, expected: str) -> None:
    assert Settings(database_url=given).database_url == expected


async def test_live_needs_no_database(client: AsyncClient) -> None:
    r = await client.get("/api/live")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


def _request(headers: dict[str, str], peer: str = "10.0.0.1") -> Request:
    raw = [(k.lower().encode(), v.encode()) for k, v in headers.items()]
    return Request({"type": "http", "headers": raw, "client": (peer, 1234)})


def test_client_ip_uses_proxy_header_only_when_gated() -> None:
    req = _request({"X-Client-IP": "203.0.113.9"})
    assert client_ip(req, 0, proxy_header=True) == "203.0.113.9"
    assert client_ip(req, 0) == "10.0.0.1"
    assert client_ip(_request({}), 0, proxy_header=True) == "10.0.0.1"


@pytest.fixture
async def gated(tmp_path: Path) -> AsyncClient:
    settings = Settings(
        environment="test",
        database_url=f"sqlite+aiosqlite:///{(tmp_path / 'g.db').as_posix()}",
        proxy_secret="s3cret-value",  # type: ignore[arg-type]
        log_level="WARNING",
    )
    app = create_app(settings)
    return AsyncClient(transport=ASGITransport(app=app), base_url="http://test")


async def test_proxy_gate_blocks_direct_access(gated: AsyncClient) -> None:
    async with gated as c:
        r = await c.get("/api/v1/profile")
        assert r.status_code == 403
        assert r.json()["error"]["code"] == "forbidden"
        assert "x-request-id" in r.headers
        wrong = await c.get("/api/v1/profile", headers={"X-Proxy-Secret": "nope"})
        assert wrong.status_code == 403
        assert (await c.get("/api/live")).status_code == 200


async def test_proxy_gate_admits_the_proxy(gated: AsyncClient) -> None:
    async with gated as c:
        r = await c.get("/api/v1/nope", headers={"X-Proxy-Secret": "s3cret-value"})
        assert r.status_code == 404  # reached the app's router
