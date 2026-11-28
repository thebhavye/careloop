"""Support ticket raised for a customer."""

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import JSON, DateTime, ForeignKey, Index, String, Text, func, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.conversation import Conversation
    from app.models.customer import Customer


class SupportTicket(Base):
    __tablename__ = "support_tickets"
    __table_args__ = (
        Index(
            "uq_support_tickets_open_escalation_conversation",
            "conversation_id",
            unique=True,
            postgresql_where=text(
                "escalation_reason IS NOT NULL AND status IN ('open', 'in_progress', 'waiting') AND conversation_id IS NOT NULL"
            ),
            sqlite_where=text(
                "escalation_reason IS NOT NULL AND status IN ('open', 'in_progress', 'waiting') AND conversation_id IS NOT NULL"
            ),
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    customer_id: Mapped[int] = mapped_column(
        ForeignKey("customers.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    conversation_id: Mapped[int | None] = mapped_column(
        ForeignKey("conversations.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    status: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    priority: Mapped[str] = mapped_column(String(16), nullable=False, index=True)
    escalation_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    conversation_summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    # Structured handoff brief (see app/services/support/handoff.py).
    handoff_summary: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    customer: Mapped["Customer"] = relationship(back_populates="support_tickets")
    conversation: Mapped["Conversation | None"] = relationship(
        back_populates="support_tickets"
    )
