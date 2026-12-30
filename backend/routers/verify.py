import json
from fastapi import APIRouter, UploadFile, File, Form
from typing import Optional
from services.gemini_service import verify_content, verify_guide_chat
from schemas.models import VerifyResponse, VerifyGuideResponse

router = APIRouter()


@router.post("/verify", response_model=VerifyResponse)
async def verify(
    file: Optional[UploadFile] = File(None),
    text_content: Optional[str] = Form(None),
    mode: Optional[str] = Form("project"),
    domain: Optional[str] = Form("auto"),
):
    image_bytes = None
    mime_type = None
    if file:
        image_bytes = await file.read()
        mime_type = file.content_type or "image/jpeg"

    result = await verify_content(
        image_bytes,
        mime_type,
        text_content,
        mode=mode or "project",
        domain=domain or "auto",
    )
    return result


@router.post("/verify/guide", response_model=VerifyGuideResponse)
async def verify_guide(
    message: str = Form(...),
    project_context: Optional[str] = Form(""),
    history: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
):
    parsed_history = []
    if history:
        try:
            loaded = json.loads(history)
            if isinstance(loaded, list):
                parsed_history = loaded
        except (ValueError, TypeError):
            parsed_history = []

    image_bytes = None
    mime_type = None
    if file:
        image_bytes = await file.read()
        mime_type = file.content_type or "image/jpeg"

    result = await verify_guide_chat(
        message=message,
        project_context=project_context or "",
        history=parsed_history,
        image_bytes=image_bytes,
        mime_type=mime_type,
    )
    return result
