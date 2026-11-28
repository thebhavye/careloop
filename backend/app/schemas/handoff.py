"""Shared handoff state returned to the customer chat."""

from pydantic import BaseModel


class HandoffState(BaseModel):
    ticket_id: int
    status: str
    active: bool
    agent_joined: bool
    agent_name: str | None = None
