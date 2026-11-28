"""Pydantic schemas for support ticket responses."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.customer import CustomerRead


class SupportTicketRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: int
    conversation_id: int | None
    status: str
    priority: str
    created_at: datetime
    escalation_reason: str | None = None
    conversation_summary: str | None = None
    handoff_summary: dict | None = None


class SupportTicketCreate(BaseModel):
    customer_id: int = Field(gt=0)
    conversation_id: int | None = Field(default=None, gt=0)
    status: Literal["open", "in_progress", "waiting", "resolved"]
    priority: Literal["low", "normal", "high", "urgent"]


class SupportTicketUpdate(BaseModel):
    """Fields an agent may change on an open ticket."""

    status: Literal["open", "in_progress", "waiting", "resolved"] | None = None
    priority: Literal["low", "normal", "high", "urgent"] | None = None


class SupportTicketDetail(SupportTicketRead):
    customer: CustomerRead
