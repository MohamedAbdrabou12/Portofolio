from __future__ import annotations

from collections.abc import AsyncIterator

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import Settings
from app.db import models  # noqa: F401  (register all tables)
from app.db.base import Base
from app.main import create_app

# Tests are hermetic: never read a developer's backend/.env (it may point at a real database).
Settings.model_config["env_file"] = None


@pytest.fixture(scope="session")
def settings(tmp_path_factory: pytest.TempPathFactory) -> Settings:
    db_file = tmp_path_factory.mktemp("db") / "test.db"
    return Settings(
        environment="test",
        database_url=f"sqlite+aiosqlite:///{db_file.as_posix()}",
        max_body_bytes=2048,
        log_level="WARNING",
        # The test client speaks plain HTTP, which never carries Secure cookies.
        admin_cookie_secure=False,
    )


@pytest.fixture(scope="session")
async def client(settings: Settings) -> AsyncIterator[AsyncClient]:
    engine = create_async_engine(settings.database_url)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await engine.dispose()

    app = create_app(settings)
    async with app.router.lifespan_context(app):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as c:
            yield c


@pytest.fixture(scope="session")
async def sessionmaker(
    settings: Settings, client: AsyncClient
) -> AsyncIterator[async_sessionmaker[AsyncSession]]:
    """Direct DB access to the same database the app uses (tables exist once `client` ran)."""
    engine = create_async_engine(settings.database_url)
    yield async_sessionmaker(engine, expire_on_commit=False)
    await engine.dispose()
