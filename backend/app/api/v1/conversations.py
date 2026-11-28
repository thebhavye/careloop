"""Conversation read and message endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.pagination import LimitParam, SkipParam
from app.api.security import AdminOnly
from app.db.session import get_db
from app.models import Conversation, Message
from app.repositories import conversations as conversations_repo
from app.schemas.conversation import (
    ConversationDetail,
    ConversationMessageCreate,
    ConversationMessageRead,
    ConversationRead,
    ConversationUpdates,
)
from app.services.support import handoff as handoff_service

router = APIRouter(tags=["conversations"])


@router.get("", response_model=list[ConversationRead], summary="List conversations", dependencies=AdminOnly)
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
    dependencies=AdminOnly,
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
    dependencies=AdminOnly,
)
def add_conversation_message(
    conversation_id: int,
    payload: ConversationMessageCreate,
    db: Session = Depends(get_db),
) -> Message:
    """Persist a customer, agent, or system message on a conversation.

    An agent reply on an escalated conversation also announces the agent to the
    customer (once) and moves the ticket from `open` to `in_progress`.
    """
    if conversations_repo.get_conversation_customer_id(db, conversation_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found",
        )
    if payload.role == "agent":
        return handoff_service.post_agent_message(
            db,
            conversation_id=conversation_id,
            content=payload.content,
            author_name=payload.author_name,
        )
    return conversations_repo.create_message(
        db,
        conversation_id=conversation_id,
        role=payload.role,
        content=payload.content,
    )


@router.get(
    "/{conversation_id}/updates",
    response_model=ConversationUpdates,
    summary="Poll for human-agent messages and handoff state",
)
def get_conversation_updates(
    conversation_id: int,
    customer_id: int = Query(gt=0, description="Owner of the conversation; mismatches return 404"),
    after_id: int = Query(default=0, ge=0, description="Return only messages with a larger ID"),
    db: Session = Depends(get_db),
) -> ConversationUpdates:
    """Return agent and system messages after `after_id`, plus the current handoff state.

    The customer chat already holds its own messages and the assistant's replies,
    so only the human side is returned. A wrong `customer_id` is reported as a
    missing conversation so IDs cannot be probed.
    """
    owner = conversations_repo.get_conversation_customer_id(db, conversation_id)
    if owner is None or owner != customer_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")
    messages = db.scalars(
        select(Message)
        .where(
            Message.conversation_id == conversation_id,
            Message.role.in_(("agent", "system")),
            Message.id > after_id,
        )
        .order_by(Message.id)
        .limit(100)
    ).all()
    ticket = handoff_service.latest_escalation_ticket(db, conversation_id)
    return ConversationUpdates(
        conversation_id=conversation_id,
        messages=[ConversationMessageRead.model_validate(m) for m in messages],
        handoff=handoff_service.handoff_state(db, ticket),
    )
