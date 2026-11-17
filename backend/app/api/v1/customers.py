"""Customer endpoints. Creating and churning a customer fire lifecycle emails."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.api.pagination import LimitParam, SkipParam
from app.db.session import get_db
from app.models import Customer
from app.repositories import customers as customers_repo
from app.schemas.customer import CustomerCreate, CustomerRead, CustomerUpdate
from app.services.email import engine as email_engine

router = APIRouter(tags=["customers"])


@router.get("", response_model=list[CustomerRead], summary="List customers")
def list_customers(
    skip: SkipParam = 0,
    limit: LimitParam = 50,
    db: Session = Depends(get_db),
) -> list[Customer]:
    """Return customers ordered by ID. Returns an empty list when there are none."""
    return customers_repo.list_customers(db, skip=skip, limit=limit)


@router.post(
    "",
    response_model=CustomerRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create a customer and send welcome email 1",
)
def create_customer(payload: CustomerCreate, db: Session = Depends(get_db)) -> Customer:
    """Create a customer. Trialing or active customers get the welcome email at once."""
    if customers_repo.get_customer_by_email(db, payload.email) is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, detail="Email already registered")
    customer = Customer(
        name=payload.name.strip(),
        email=payload.email,
        status=payload.status,
        last_active_at=func.now(),
    )
    db.add(customer)
    db.commit()
    db.refresh(customer)
    email_engine.on_customer_created(db, customer)
    return customer


@router.patch(
    "/{customer_id}",
    response_model=CustomerRead,
    summary="Change status or record activity",
)
def update_customer(
    customer_id: int, payload: CustomerUpdate, db: Session = Depends(get_db)
) -> Customer:
    """Update a customer. A change to ``churned`` sends the cancellation email."""
    customer = customers_repo.get_customer(db, customer_id)
    if customer is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Customer not found")
    became_churned = payload.status == "churned" and customer.status != "churned"
    if payload.status is not None:
        customer.status = payload.status
    if payload.touch_activity:
        customer.last_active_at = func.now()
    db.commit()
    db.refresh(customer)
    if became_churned:
        email_engine.on_customer_churned(db, customer)
    return customer
