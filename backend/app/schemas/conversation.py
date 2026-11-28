"""Pydantic schemas for conversation responses."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.customer import CustomerRead
from app.schemas.handoff import HandoffState


class ConversationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: int
    status: str
    created_at: datetime
    updated_at: datetime


class ConversationMessageCreate(BaseModel):
    role: Literal["customer", "assistant", "agent", "system"]
    content: str = Field(min_length=1)
    # Shown to the customer when an agent replies, e.g. "Sam".
    author_name: str | None = Field(default=None, max_length=80)


class ConversationMessageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    conversation_id: int
    role: str
    content: str
    created_at: datetime
    author_name: str | None = None


class ConversationDetail(ConversationRead):
    customer: CustomerRead
    messages: list[ConversationMessageRead]


class ConversationUpdates(BaseModel):
    """What the customer chat polls for: human-side messages and handoff state."""

    conversation_id: int
    messages: list[ConversationMessageRead]
    handoff: HandoffState | None
