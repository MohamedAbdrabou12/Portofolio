from __future__ import annotations

import os
import subprocess
import sys
import textwrap
from pathlib import Path

import pytest
from httpx import AsyncClient
from pydantic import ValidationError
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.config import Settings
from app.modules.admin.models import AdminUser
from app.modules.admin.security import COOKIE_NAME, hash_password, validate_password

EMAIL = "owner@example.com"
PASSWORD = "correct horse battery"


@pytest.fixture(scope="module")
async def admin(sessionmaker: async_sessionmaker[AsyncSession]) -> AdminUser:
    async with sessionmaker() as session:
        user = AdminUser(email=EMAIL, password_hash=hash_password(PASSWORD))
        session.add(user)
        await session.commit()
        return user


async def _submit(client: AsyncClient, subject: str) -> int:
    r = await client.post(
        "/api/v1/submissions",
        json={
            "kind": "contact",
            "name": "Ada Lovelace",
            "email": "ada@example.com",
            "subject": subject,
            "message": "I would like to discuss a backend project.",
            "elapsed_ms": 9000,
        },
    )
    assert r.status_code == 201, r.text
    return int(r.json()["id"])


async def _login(client: AsyncClient) -> str:
    r = await client.post("/api/v1/admin/auth/login", json={"email": EMAIL, "password": PASSWORD})
    assert r.status_code == 200, r.text
    return str(r.json()["csrf_token"])


def test_password_policy() -> None:
    with pytest.raises(ValueError):
        validate_password("short")
    with pytest.raises(ValueError):
        validate_password("é" * 40)  # 80 bytes: over bcrypt's limit


def test_production_requires_secure_cookie() -> None:
    with pytest.raises(ValidationError, match="ADMIN_COOKIE_SECURE"):
        Settings(
            environment="production",
            database_url="postgresql+asyncpg://u:p@db/x",
            jwt_secret="x" * 40,  # type: ignore[arg-type]
            ip_hash_salt="y" * 40,  # type: ignore[arg-type]
            admin_cookie_secure=False,
        )


async def test_admin_api_requires_a_session(client: AsyncClient) -> None:
    client.cookies.clear()
    r = await client.get("/api/v1/admin/submissions")
    assert r.status_code == 401
    assert r.json()["error"]["code"] == "unauthorized"
    r = await client.get(
        "/api/v1/admin/submissions", headers={"Cookie": f"{COOKIE_NAME}=forged.token.value"}
    )
    assert r.status_code == 401


async def test_login_rejects_bad_credentials_uniformly(
    client: AsyncClient, admin: AdminUser
) -> None:
    client.cookies.clear()
    wrong = await client.post(
        "/api/v1/admin/auth/login", json={"email": EMAIL, "password": "nope-nope-nope"}
    )
    unknown = await client.post(
        "/api/v1/admin/auth/login", json={"email": "who@example.com", "password": PASSWORD}
    )
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()
    assert COOKIE_NAME not in client.cookies


async def test_full_admin_workflow(client: AsyncClient, admin: AdminUser) -> None:
    client.cookies.clear()
    submission_id = await _submit(client, "Admin workflow test")

    r = await client.post("/api/v1/admin/auth/login", json={"email": EMAIL, "password": PASSWORD})
    assert r.status_code == 200
    cookie = r.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=strict" in cookie and "path=/api/v1/admin" in cookie
    csrf = r.json()["csrf_token"]

    r = await client.get("/api/v1/admin/submissions", params={"q": "workflow test"})
    assert r.status_code == 200
    assert r.headers["cache-control"] == "no-store"
    items = r.json()["items"]
    assert [i["id"] for i in items] == [submission_id]
    assert items[0]["read"] is False
    # The outbox row was written with the submission; no provider is configured in tests.
    assert items[0]["notification_status"] == "pending"

    # Mutations require the CSRF token bound to this session.
    r = await client.patch(f"/api/v1/admin/submissions/{submission_id}", json={"read": True})
    assert r.status_code == 403
    assert r.json()["error"]["code"] == "csrf_failed"

    headers = {"X-CSRF-Token": csrf}
    r = await client.patch(
        f"/api/v1/admin/submissions/{submission_id}",
        json={"read": True, "status": "in_progress"},
        headers=headers,
    )
    assert r.status_code == 200
    assert r.json()["read"] is True and r.json()["status"] == "in_progress"

    r = await client.post(
        f"/api/v1/admin/submissions/{submission_id}/notes",
        json={"body": "Replied by phone."},
        headers=headers,
    )
    assert r.status_code == 201
    detail = r.json()
    assert [n["body"] for n in detail["notes"]] == ["Replied by phone."]
    assert detail["notes"][0]["author_email"] == EMAIL
    assert detail["message"].startswith("I would like")

    notification_id = detail["notifications"][0]["id"]
    r = await client.post(
        f"/api/v1/admin/submissions/{submission_id}/notifications/{notification_id}/retry",
        headers=headers,
    )
    assert r.status_code == 409  # only failed notifications can be retried

    r = await client.patch(
        f"/api/v1/admin/submissions/{submission_id}", json={"status": "archived"}, headers=headers
    )
    assert r.status_code == 200
    inbox = (await client.get("/api/v1/admin/submissions")).json()["items"]
    assert submission_id not in [i["id"] for i in inbox]  # archived items leave the inbox
    archived = (await client.get("/api/v1/admin/submissions", params={"status": "archived"})).json()
    assert submission_id in [i["id"] for i in archived["items"]]

    stats = (await client.get("/api/v1/admin/stats")).json()
    assert stats["total"] >= 1 and stats["email_provider"] == "disabled"

    # Logout revokes the session server-side, even if the old cookie is replayed.
    old_cookie = client.cookies.get(COOKIE_NAME, path="/api/v1/admin")
    assert old_cookie
    r = await client.post("/api/v1/admin/auth/logout", headers=headers)
    assert r.status_code == 204
    client.cookies.clear()
    r = await client.get("/api/v1/admin/stats", headers={"Cookie": f"{COOKIE_NAME}={old_cookie}"})
    assert r.status_code == 401


async def test_unknown_submission_is_404(client: AsyncClient, admin: AdminUser) -> None:
    client.cookies.clear()
    await _login(client)
    r = await client.get("/api/v1/admin/submissions/999999")
    assert r.status_code == 404


def test_cli_creates_admin_in_a_fresh_interpreter(tmp_path: Path) -> None:
    """Runs the real CLI in a new process (catches mapper-registration bugs the app hides)."""
    url = f"sqlite+aiosqlite:///{(tmp_path / 'cli.db').as_posix()}"
    backend = Path(__file__).resolve().parents[1]
    env = {**os.environ, "DATABASE_URL": url, "PYTHONPATH": str(backend)}
    setup = textwrap.dedent(
        """
        import asyncio, os
        from sqlalchemy.ext.asyncio import create_async_engine
        import app.db.models
        from app.db.base import Base

        async def main():
            engine = create_async_engine(os.environ["DATABASE_URL"])
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)
            await engine.dispose()

        asyncio.run(main())
        """
    )
    subprocess.run([sys.executable, "-c", setup], check=True, env=env, cwd=backend)
    run = textwrap.dedent(
        """
        import getpass, sys
        getpass.getpass = lambda prompt="": "a-long-enough-password"
        sys.argv = ["cli", "create-admin", "--email", "cli@example.com"]
        from app.modules.admin.cli import main
        main()
        """
    )
    result = subprocess.run(
        [sys.executable, "-c", run],
        env=env,
        cwd=backend,
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode == 0, result.stderr
    assert "Created admin cli@example.com" in result.stdout
    assert "a-long-enough-password" not in result.stdout + result.stderr
