"""Request and response models for the grounded Flowbase support API."""

from pydantic import BaseModel, Field, StringConstraints
from typing import Annotated

from app.schemas.handoff import HandoffState

QuestionText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4000)]


class AnswerRequest(BaseModel):
    question: QuestionText
    customer_id: int = Field(gt=0)
    conversation_id: int | None = Field(default=None, gt=0)


class AnswerSource(BaseModel):
    document: str
    section: str | None = None


class AnswerResponse(BaseModel):
    # null while a person owns the conversation: the message was relayed to them.
    answer: str | None
    conversation_id: int
    sources: list[AnswerSource]
    escalate: bool
    escalation_reason: str | None = None
    handoff: HandoffState | None = None
