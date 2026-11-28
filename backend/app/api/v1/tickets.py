"""Support ticket read and create endpoints."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.pagination import LimitParam, SkipParam
from app.db.session import get_db
from app.models import SupportTicket
from app.repositories import conversations as conversations_repo
from app.repositories import customers as customers_repo
from app.repositories import support_tickets as tickets_repo
from app.services.support import handoff as handoff_service
from app.schemas.support_ticket import (
    SupportTicketCreate,
    SupportTicketDetail,
    SupportTicketRead,
    SupportTicketUpdate,
)

router = APIRouter(tags=["tickets"])


@router.get("", response_model=list[SupportTicketRead], summary="List support tickets")
def list_support_tickets(
    skip: SkipParam = 0,
    limit: LimitParam = 50,
    db: Session = Depends(get_db),
) -> list[SupportTicket]:
    """Return support tickets ordered by ID. Empty list when none exist."""
    return tickets_repo.list_support_tickets(db, skip=skip, limit=limit)


@router.get(
    "/{ticket_id}",
    response_model=SupportTicketDetail,
    summary="Get a support ticket with its customer",
)
def get_support_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
) -> SupportTicket:
    """Return one ticket and its associated customer information."""
    ticket = tickets_repo.get_support_ticket(db, ticket_id)
    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Support ticket not found",
        )
    return ticket


@router.post(
    "",
    response_model=SupportTicketDetail,
    status_code=status.HTTP_201_CREATED,
    summary="Create a support ticket",
)
def create_support_ticket(
    payload: SupportTicketCreate,
    db: Session = Depends(get_db),
) -> SupportTicket:
    """Create a ticket after validating its customer and optional conversation."""
    if customers_repo.get_customer(db, payload.customer_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found",
        )

    if payload.conversation_id is not None:
        conversation_customer_id = conversations_repo.get_conversation_customer_id(
            db, payload.conversation_id
        )
        if conversation_customer_id is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found",
            )
        if conversation_customer_id != payload.customer_id:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Conversation does not belong to the specified customer",
            )

    return tickets_repo.create_support_ticket(
        db,
        customer_id=payload.customer_id,
        conversation_id=payload.conversation_id,
        status=payload.status,
        priority=payload.priority,
    )


@router.patch(
    "/{ticket_id}",
    response_model=SupportTicketDetail,
    summary="Update a support ticket",
)
def update_support_ticket(
    ticket_id: int,
    payload: SupportTicketUpdate,
    db: Session = Depends(get_db),
) -> SupportTicket:
    """Change the status or priority of an existing ticket.

    Resolving an escalation posts a system message to the customer's chat so they
    know the person has stepped away and the assistant is back.
    """
    ticket = tickets_repo.get_support_ticket(db, ticket_id)
    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Support ticket not found",
        )
    if payload.status == "resolved" and ticket.status != "resolved":
        handoff_service.announce_resolution(db, ticket)
    return tickets_repo.update_support_ticket(
        db,
        ticket,
        status=payload.status,
        priority=payload.priority,
    )
