"""Pydantic schemas for conversation responses."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.customer import CustomerRead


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


class ConversationMessageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    conversation_id: int
    role: str
    content: str
    created_at: datetime


class ConversationDetail(ConversationRead):
    customer: CustomerRead
    messages: list[ConversationMessageRead]
