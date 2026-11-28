"""add email opt-out timestamp to customers

Revision ID: d8e1f3a5b702
Revises: c5d2e8f4a913
Create Date: 2026-11-28
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "d8e1f3a5b702"
down_revision: Union[str, Sequence[str], None] = "c5d2e8f4a913"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("customers", sa.Column("email_opt_out_at", sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    op.drop_column("customers", "email_opt_out_at")
