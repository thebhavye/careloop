"""Pydantic schemas for lifecycle email endpoints."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class EmailStepRead(BaseModel):
    id: str
    label: str
    delay_days: int
    delay_label: str
    subject: str
    preheader: str
    body: list[str]
    cta_label: str
    cta_path: str


class EmailFlowRead(BaseModel):
    id: str
    name: str
    purpose: str
    audience: str
    trigger_kind: str
    trigger: str
    trigger_logic: list[str]
    steps: list[EmailStepRead]
    sent_count: int


class EmailPreview(BaseModel):
    flow_id: str
    step_id: str
    subject: str
    preheader: str
    text: str
    html: str
    unsubscribe_url: str | None = None
    list_unsubscribe_url: str | None = None


class UnsubscribeRequest(BaseModel):
    customer_id: int
    token: str


class SubscriptionStatus(BaseModel):
    customer_id: int
    subscribed: bool


class EmailEventRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: int
    event_type: str
    status: str
    step_id: str | None
    subject: str | None
    trigger_reason: str | None
    created_at: datetime


class EmailRunRequest(BaseModel):
    dry_run: bool = False
    # Demo/testing aid: evaluate triggers as if it were this moment.
    now: datetime | None = None


class FeatureUpdateRequest(BaseModel):
    campaign_key: str = Field(min_length=1, max_length=64, pattern=r"^[A-Za-z0-9_.-]+$")
    dry_run: bool = False


class EmailOutcomeRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    customer_id: int
    flow_id: str
    step_id: str
    subject: str
    reason: str
    status: str
    event_id: int | None


class EmailRunResponse(BaseModel):
    dry_run: bool
    transport: str
    count: int
    emails: list[EmailOutcomeRead]
