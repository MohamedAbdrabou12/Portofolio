"""Public health endpoints used by Docker health checks and uptime monitors."""

from __future__ import annotations

import logging
from datetime import UTC, datetime
from typing import Literal

from fastapi import APIRouter, Response, status
from pydantic import BaseModel
from sqlalchemy import text

from app.core.config import SettingsDep
from app.db.session import SessionDep

router = APIRouter(tags=["health"])
logger = logging.getLogger("app.health")


class HealthOut(BaseModel):
    status: Literal["ok", "degraded"]
    version: str
    environment: str
    database: Literal["ok", "unavailable"]
    time: datetime


@router.get("/live", summary="Liveness only (no database): for keep-alive pings and host probes")
async def live() -> dict[str, str]:
    # Never touches the database, so pinging it does not keep a scale-to-zero database awake.
    return {"status": "ok"}


@router.get("/health", response_model=HealthOut, summary="Liveness and database readiness")
async def health(session: SessionDep, settings: SettingsDep, response: Response) -> HealthOut:
    db_state: Literal["ok", "unavailable"] = "ok"
    try:
        await session.execute(text("SELECT 1"))
    except Exception:
        logger.warning("health_db_unavailable")
        db_state = "unavailable"
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return HealthOut(
        status="ok" if db_state == "ok" else "degraded",
        version=settings.version,
        environment=settings.environment,
        database=db_state,
        time=datetime.now(UTC),
    )
