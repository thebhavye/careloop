"""Conversation read and message endpoints."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.pagination import LimitParam, SkipParam
from app.db.session import get_db
from app.models import Conversation, Message
from app.repositories import conversations as conversations_repo
from app.schemas.conversation import (
    ConversationDetail,
    ConversationMessageCreate,
    ConversationMessageRead,
    ConversationRead,
)

router = APIRouter(tags=["conversations"])


@router.get("", response_model=list[ConversationRead], summary="List conversations")
def list_conversations(
    skip: SkipParam = 0,
    limit: LimitParam = 50,
    db: Session = Depends(get_db),
) -> list[Conversation]:
    """Return conversations ordered by ID. Empty list when none exist."""
    return conversations_repo.list_conversations(db, skip=skip, limit=limit)


@router.get(
    "/{conversation_id}",
    response_model=ConversationDetail,
    summary="Get a conversation with customer and messages",
)
def get_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
) -> Conversation:
    """Return one conversation, its customer, and chronologically ordered messages."""
    conversation = conversations_repo.get_conversation(db, conversation_id)
    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found",
        )
    return conversation


@router.post(
    "/{conversation_id}/messages",
    response_model=ConversationMessageRead,
    status_code=status.HTTP_201_CREATED,
    summary="Add a message to a conversation",
)
def add_conversation_message(
    conversation_id: int,
    payload: ConversationMessageCreate,
    db: Session = Depends(get_db),
) -> Message:
    """Persist a customer, agent, or system message on a conversation."""
    if conversations_repo.get_conversation_customer_id(db, conversation_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found",
        )
    return conversations_repo.create_message(
        db,
        conversation_id=conversation_id,
        role=payload.role,
        content=payload.content,
    )
