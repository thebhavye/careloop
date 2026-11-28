"""Aggregate router for version 1 of the API."""

from fastapi import APIRouter

from app.api.security import AdminOnly
from app.api.v1 import answer, conversations, customers, emails, tickets

api_router = APIRouter()
# Staff-only routers. Conversations and emails mark their own staff routes,
# because each also has customer-facing endpoints.
api_router.include_router(customers.router, prefix="/customers", dependencies=AdminOnly)
api_router.include_router(conversations.router, prefix="/conversations")
api_router.include_router(tickets.router, prefix="/tickets", dependencies=AdminOnly)
api_router.include_router(emails.router, prefix="/emails")
api_router.include_router(answer.router)
