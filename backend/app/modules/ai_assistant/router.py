from __future__ import annotations

from fastapi import APIRouter, Request

from app.core.config import SettingsDep
from app.core.ratelimit import Limit, enforce
from app.modules.ai_assistant.schemas import ChatIn, ChatOut
from app.modules.ai_assistant.service import Mira

router = APIRouter(prefix="/assistant", tags=["assistant"])

PER_CLIENT = Limit("mira", max_requests=20, window_seconds=600)
GLOBAL = Limit("mira-global", max_requests=600, window_seconds=3600)


def get_mira(request: Request) -> Mira:
    mira: Mira | None = getattr(request.app.state, "mira", None)
    if mira is None:
        mira = Mira.build(request.app.state.settings)
        request.app.state.mira = mira
    return mira


@router.post(
    "/chat",
    response_model=ChatOut,
    summary="Ask MIRA about Mohamed, his projects and this platform",
    responses={429: {"description": "Rate limited (20 per 10 minutes per client)"}},
)
async def chat(payload: ChatIn, request: Request, settings: SettingsDep) -> ChatOut:
    await enforce(request, settings, PER_CLIENT)
    await enforce(request, settings, GLOBAL, scope="all")
    return await get_mira(request).chat(payload, request.app.state.ratelimit_store)
