from fastapi import APIRouter

from app.api.auth import router as auth_router
from app.api.templates import router as templates_router
from app.api.documents import router as documents_router
from app.api.pdf import router as pdf_router
from app.api.voice import router as voice_router

api_router = APIRouter()

api_router.include_router(auth_router)
api_router.include_router(templates_router)
api_router.include_router(documents_router)
api_router.include_router(pdf_router)
api_router.include_router(voice_router)
