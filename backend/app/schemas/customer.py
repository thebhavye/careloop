"""Pydantic schemas for customer responses."""

from datetime import datetime

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class CustomerRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    status: str
    created_at: datetime
    last_active_at: datetime | None
    email_opt_out_at: datetime | None = None


CustomerStatus = Literal["trialing", "active", "inactive", "churned"]


class CustomerCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    email: str = Field(min_length=3, max_length=320, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    status: CustomerStatus = "trialing"


class CustomerUpdate(BaseModel):
    status: CustomerStatus | None = None
    # Record product activity now; ends any inactivity period.
    touch_activity: bool = False
