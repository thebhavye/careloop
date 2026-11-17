"""prevent duplicate open AI escalation tickets per conversation

Revision ID: 91a602c8e1f3
Revises: e314a0c1b72f
Create Date: 2026-11-15
"""

from typing import Sequence, Union

from alembic import op

revision: str = "91a602c8e1f3"
down_revision: Union[str, Sequence[str], None] = "e314a0c1b72f"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        "CREATE UNIQUE INDEX uq_support_tickets_open_escalation_conversation "
        "ON support_tickets (conversation_id) "
        "WHERE escalation_reason IS NOT NULL "
        "AND status IN ('open', 'in_progress', 'waiting') "
        "AND conversation_id IS NOT NULL"
    )


def downgrade() -> None:
    op.drop_index(
        "uq_support_tickets_open_escalation_conversation", table_name="support_tickets"
    )
