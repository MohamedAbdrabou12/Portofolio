"""Application factory for the Mohamed Abdrabou.ai API."""

from __future__ import annotations

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import IntegrityError, OperationalError, ProgrammingError

from app.core.config import Settings, get_settings
from app.core.errors import register_exception_handlers
from app.core.logging import configure_logging
from app.core.middleware import (
    BodySizeLimitMiddleware,
    ProxySecretMiddleware,
    RequestContextMiddleware,
)
from app.core.ratelimit import build_store
from app.db.seed import seed
from app.db.session import Database
from app.modules.admin.router import router as admin_router
from app.modules.ai_assistant.router import router as assistant_router
from app.modules.contact.router import router as contact_router
from app.modules.health.router import router as health_router
from app.modules.notifications.service import Dispatcher
from app.modules.portfolio.router import router as portfolio_router
from app.modules.projects.router import router as projects_router

logger = logging.getLogger("app.main")


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    configure_logging(settings.log_level)

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        db = Database(settings)
        app.state.db = db
        if settings.seed_on_startup:
            try:
                async with db.sessionmaker() as session:
                    # Outside production, content/ edits always win (the container entrypoint
                    # syncs once before workers start, see docker-entrypoint.sh).
                    await seed(session, settings.content_dir, sync=not settings.is_production)
            except IntegrityError:
                # Another worker seeded the same rows at the same moment; theirs won.
                logger.info("seed_skipped_concurrent_worker")
            except (OperationalError, ProgrammingError):
                # Tables missing: migrations have not been applied yet.
                logger.warning("seed_skipped_run_migrations")
        dispatcher = Dispatcher(db.sessionmaker, settings)
        app.state.dispatcher = dispatcher
        if settings.notification_dispatcher and settings.environment != "test":
            dispatcher.start()
        logger.info(
            "email_notifications",
            extra={"provider": settings.email_provider, "enabled": dispatcher.enabled},
        )
        try:
            yield
        finally:
            await dispatcher.stop()
            await db.dispose()

    app = FastAPI(
        title=settings.app_name,
        version=settings.version,
        description=(
            "Public and administrative API behind Mohamed Abdrabou.ai, the personal engineering "
            "ecosystem of Mohamed Abdrabou."
        ),
        docs_url="/api/docs",
        redoc_url=None,
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )

    # Middleware order: last added runs first (outermost).
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["GET", "POST", "PATCH", "DELETE"],
        allow_headers=["Content-Type", "Authorization", "X-Request-ID", "X-CSRF-Token"],
        expose_headers=["X-Request-ID", "Retry-After"],
        max_age=600,
    )
    app.add_middleware(BodySizeLimitMiddleware, max_bytes=settings.max_body_bytes)
    if settings.proxy_secret is not None:
        app.add_middleware(ProxySecretMiddleware, secret=settings.proxy_secret.get_secret_value())
    app.add_middleware(RequestContextMiddleware)

    app.state.settings = settings
    app.state.ratelimit_store = build_store(settings)
    register_exception_handlers(app)

    api = APIRouter(prefix="/api")
    api.include_router(health_router)
    v1 = APIRouter(prefix="/v1")
    v1.include_router(portfolio_router)
    v1.include_router(projects_router)
    v1.include_router(contact_router)
    v1.include_router(admin_router)
    v1.include_router(assistant_router)
    api.include_router(v1)
    app.include_router(api)
    return app


app = create_app()
