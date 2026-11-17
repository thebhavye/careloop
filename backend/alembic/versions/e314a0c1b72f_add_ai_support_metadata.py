"""add support escalation and answer idempotency metadata

Revision ID: e314a0c1b72f
Revises: bafed6c4bd4e2
Create Date: 2026-11-15
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "e314a0c1b72f"
down_revision: Union[str, Sequence[str], None] = "bafed6c4bd4e2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("messages", sa.Column("request_key", sa.String(length=128), nullable=True))
    op.add_column("messages", sa.Column("metadata_json", sa.JSON(), nullable=True))
    op.create_unique_constraint(
        "uq_messages_request_key_role", "messages", ["request_key", "role"]
    )
    op.add_column("support_tickets", sa.Column("escalation_reason", sa.Text(), nullable=True))
    op.add_column("support_tickets", sa.Column("conversation_summary", sa.Text(), nullable=True))


def downgrade() -> None:
    op.drop_column("support_tickets", "conversation_summary")
    op.drop_column("support_tickets", "escalation_reason")
    op.drop_constraint("uq_messages_request_key_role", "messages", type_="unique")
    op.drop_column("messages", "metadata_json")
    op.drop_column("messages", "request_key")
