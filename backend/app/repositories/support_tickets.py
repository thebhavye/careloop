"""Database queries for support tickets."""

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import SupportTicket


def list_support_tickets(
    db: Session, *, skip: int, limit: int
) -> list[SupportTicket]:
    """Return support tickets ordered by ID, using offset pagination."""
    statement = (
        select(SupportTicket).order_by(SupportTicket.id).offset(skip).limit(limit)
    )
    return list(db.scalars(statement))


def get_support_ticket(db: Session, ticket_id: int) -> SupportTicket | None:
    """Load one support ticket with its customer."""
    statement = (
        select(SupportTicket)
        .options(joinedload(SupportTicket.customer))
        .where(SupportTicket.id == ticket_id)
    )
    return db.scalars(statement).unique().one_or_none()


def create_support_ticket(
    db: Session,
    *,
    customer_id: int,
    conversation_id: int | None,
    status: str,
    priority: str,
    escalation_reason: str | None = None,
    conversation_summary: str | None = None,
    handoff_summary: dict | None = None,
    commit: bool = True,
) -> SupportTicket:
    """Persist a support ticket after the API validates its references."""
    ticket = SupportTicket(
        customer_id=customer_id,
        conversation_id=conversation_id,
        status=status,
        priority=priority,
        escalation_reason=escalation_reason,
        conversation_summary=conversation_summary,
        handoff_summary=handoff_summary,
    )
    db.add(ticket)
    if commit:
        db.commit()
        db.refresh(ticket)
    else:
        db.flush()
    return ticket


def update_support_ticket(
    db: Session,
    ticket: "SupportTicket",
    *,
    status: str | None = None,
    priority: str | None = None,
    commit: bool = True,
) -> "SupportTicket":
    """Apply partial updates to a ticket and persist the change."""
    if status is not None:
        ticket.status = status
    if priority is not None:
        ticket.priority = priority
    if commit:
        db.commit()
        db.refresh(ticket)
    else:
        db.flush()
    return ticket


def get_open_escalation_ticket(db: Session, conversation_id: int) -> SupportTicket | None:
    """Find an unresolved AI escalation ticket to prevent duplicates."""
    statement = (
        select(SupportTicket)
        .where(
            SupportTicket.conversation_id == conversation_id,
            SupportTicket.escalation_reason.is_not(None),
            SupportTicket.status.in_(("open", "in_progress", "waiting")),
        )
        .order_by(SupportTicket.created_at, SupportTicket.id)
        .limit(1)
    )
    return db.scalars(statement).first()
