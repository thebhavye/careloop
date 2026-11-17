"""Health check response schemas."""

from typing import Literal

from pydantic import BaseModel


class HealthResponse(BaseModel):
    """Separate API availability from database availability."""

    status: Literal["ok", "degraded"]
    api: Literal["ok"]
    database: Literal["ok", "unavailable"]
