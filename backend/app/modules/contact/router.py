from __future__ import annotations

from fastapi import APIRouter, Request, status

from app.core.config import SettingsDep
from app.core.ratelimit import Limit, enforce
from app.db.session import SessionDep
from app.modules.contact.schemas import SubmissionIn, SubmissionReceipt
from app.modules.contact.service import create_submission

router = APIRouter(prefix="/submissions", tags=["contact"])

PER_CLIENT = Limit("submissions", max_requests=5, window_seconds=3600)
GLOBAL = Limit("submissions-global", max_requests=200, window_seconds=3600)


@router.post(
    "",
    response_model=SubmissionReceipt,
    status_code=status.HTTP_201_CREATED,
    summary="Submit a contact message, collaboration request or feedback",
    responses={429: {"description": "Rate limited (5 per hour per client)"}},
)
async def submit(
    payload: SubmissionIn, request: Request, session: SessionDep, settings: SettingsDep
) -> SubmissionReceipt:
    fingerprint = await enforce(request, settings, PER_CLIENT)
    await enforce(request, settings, GLOBAL, scope="all")
    receipt = await create_submission(session, payload, fingerprint, settings)
    if receipt.id is not None:
        dispatcher = getattr(request.app.state, "dispatcher", None)
        if dispatcher is not None:
            await dispatcher.notify()
    return receipt
