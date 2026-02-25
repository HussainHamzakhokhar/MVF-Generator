from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from app.models.user import User
from app.services.voice_service import transcribe_audio
from app.utils.dependencies import get_current_user

router = APIRouter(prefix="/voice", tags=["Voice"])


@router.post("/transcribe")
async def transcribe(
    audio: UploadFile = File(...),
    language: str = Form(default="ur-PK"),
    current_user: User = Depends(get_current_user),
):
    if language not in ("ur-PK", "en-US"):
        raise HTTPException(status_code=400, detail="Language must be 'ur-PK' or 'en-US'")

    audio_bytes = await audio.read()
    if len(audio_bytes) == 0:
        raise HTTPException(status_code=400, detail="Empty audio file")

    try:
        text = await transcribe_audio(audio_bytes, language)
        return {"text": text, "language": language}
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
