"""Health check endpoint."""

from fastapi import APIRouter

from app.config import get_settings
from app.models.schemas import HealthResponse
from app.services.session_store import session_store

router = APIRouter(prefix="/api", tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    settings = get_settings()
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
        gemini_configured=settings.is_gemini_configured,
        gemini_model=settings.gemini_model,
        active_sessions=session_store.count(),
    )
