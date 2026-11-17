"""Aggregate router for version 1 of the API."""

from fastapi import APIRouter

from app.api.v1 import answer, conversations, customers, emails, tickets

api_router = APIRouter()
api_router.include_router(customers.router, prefix="/customers")
api_router.include_router(conversations.router, prefix="/conversations")
api_router.include_router(tickets.router, prefix="/tickets")
api_router.include_router(emails.router, prefix="/emails")
api_router.include_router(answer.router)
