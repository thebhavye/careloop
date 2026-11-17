"""Database queries for conversations."""

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session, joinedload, selectinload

from app.models import Conversation, Message


def list_conversations(db: Session, *, skip: int, limit: int) -> list[Conversation]:
    """Return conversations ordered by ID, using offset pagination."""
    statement = select(Conversation).order_by(Conversation.id).offset(skip).limit(limit)
    return list(db.scalars(statement))


def get_conversation(db: Session, conversation_id: int) -> Conversation | None:
    """Load one conversation with its customer and chronologically ordered messages."""
    statement = (
        select(Conversation)
        .options(
            joinedload(Conversation.customer),
            selectinload(Conversation.messages),
        )
        .where(Conversation.id == conversation_id)
    )
    conversation = db.scalars(statement).unique().one_or_none()
    if conversation is not None:
        conversation.messages.sort(key=lambda message: (message.created_at, message.id))
    return conversation


def get_conversation_customer_id(db: Session, conversation_id: int) -> int | None:
    """Return the owning customer ID for reference validation."""
    statement = select(Conversation.customer_id).where(
        Conversation.id == conversation_id
    )
    return db.scalar(statement)


def create_conversation(db: Session, *, customer_id: int) -> Conversation:
    """Add a new conversation to the current transaction."""
    conversation = Conversation(customer_id=customer_id, status="open")
    db.add(conversation)
    db.flush()
    return conversation


def load_recent_messages(
    db: Session, conversation_id: int, *, limit: int
) -> list[Message]:
    """Load bounded conversation history in chronological order."""
    statement = (
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.desc(), Message.id.desc())
        .limit(limit)
    )
    return list(reversed(db.scalars(statement).all()))


def get_messages_by_request_key(db: Session, request_key: str) -> dict[str, Message]:
    """Load a prior idempotent answer request, if present."""
    rows = db.scalars(
        select(Message).where(Message.request_key == request_key)
    ).all()
    return {message.role: message for message in rows}


def create_message(
    db: Session,
    *,
    conversation_id: int,
    role: str,
    content: str,
) -> Message:
    """Persist one message for an existing conversation."""
    message = Message(
        conversation_id=conversation_id,
        role=role,
        content=content,
    )
    db.add(message)
    db.execute(
        update(Conversation)
        .where(Conversation.id == conversation_id)
        .values(updated_at=func.now())
    )
    db.commit()
    db.refresh(message)
    return message
