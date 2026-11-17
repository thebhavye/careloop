"""add lifecycle email step, subject, trigger reason and dedupe key

Revision ID: a7c41d9e5b20
Revises: 91a602c8e1f3
Create Date: 2026-11-17
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "a7c41d9e5b20"
down_revision: Union[str, Sequence[str], None] = "91a602c8e1f3"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("email_events", sa.Column("step_id", sa.String(length=64), nullable=True))
    op.add_column("email_events", sa.Column("subject", sa.String(length=255), nullable=True))
    op.add_column("email_events", sa.Column("trigger_reason", sa.Text(), nullable=True))
    op.add_column("email_events", sa.Column("dedupe_key", sa.String(length=160), nullable=True))
    op.create_unique_constraint("uq_email_events_dedupe_key", "email_events", ["dedupe_key"])


def downgrade() -> None:
    op.drop_constraint("uq_email_events_dedupe_key", "email_events", type_="unique")
    op.drop_column("email_events", "dedupe_key")
    op.drop_column("email_events", "trigger_reason")
    op.drop_column("email_events", "subject")
    op.drop_column("email_events", "step_id")
