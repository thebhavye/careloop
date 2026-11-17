"""Database queries for customers."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Customer


def list_customers(db: Session, *, skip: int, limit: int) -> list[Customer]:
    """Return customers ordered by ID, using offset pagination."""
    statement = select(Customer).order_by(Customer.id).offset(skip).limit(limit)
    return list(db.scalars(statement))


def get_customer(db: Session, customer_id: int) -> Customer | None:
    """Return one customer by ID, if present."""
    return db.get(Customer, customer_id)


def get_customer_by_email(db: Session, email: str) -> Customer | None:
    """Return one customer by exact email, if present."""
    return db.scalars(select(Customer).where(Customer.email == email)).first()
