import logging

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from app.api.health import router as health_router
from app.api.v1.router import api_router

logger = logging.getLogger(__name__)

app = FastAPI(
    title="Careloop API",
    description="Backend API for the Careloop customer lifecycle and support platform.",
    version="0.1.0",
)

app.include_router(health_router)
app.include_router(api_router, prefix="/api/v1")


@app.exception_handler(SQLAlchemyError)
async def handle_database_error(
    request: Request, exc: SQLAlchemyError
) -> JSONResponse:
    """Translate database failures into a consistent 503 response."""
    logger.exception(
        "Database error while handling %s %s", request.method, request.url.path
    )
    return JSONResponse(
        status_code=503,
        content={"detail": "Database unavailable"},
    )


@app.get("/")
def read_root() -> dict[str, str]:
    return {"name": "Careloop API", "status": "ok"}
