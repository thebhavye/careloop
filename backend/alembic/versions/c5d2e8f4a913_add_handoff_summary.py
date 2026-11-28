"""add structured handoff summary to support tickets

Revision ID: c5d2e8f4a913
Revises: a7c41d9e5b20
Create Date: 2026-11-28
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "c5d2e8f4a913"
down_revision: Union[str, Sequence[str], None] = "a7c41d9e5b20"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("support_tickets", sa.Column("handoff_summary", sa.JSON(), nullable=True))


def downgrade() -> None:
    op.drop_column("support_tickets", "handoff_summary")
