"""Lifecycle email endpoints: flow definitions, previews, sent log, triggers."""

from dataclasses import asdict
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.pagination import LimitParam, SkipParam
from app.api.security import AdminOnly
from app.config import settings
from app.db.session import get_db
from app.models import EmailEvent
from app.repositories import customers as customers_repo
from app.schemas.email import (
    EmailEventRead,
    EmailFlowRead,
    EmailPreview,
    EmailRunRequest,
    EmailRunResponse,
    FeatureUpdateRequest,
    SubscriptionStatus,
    UnsubscribeRequest,
)
from app.services.email import preferences
from app.services.email.engine import EmailOutcome, run_due_emails, send_feature_update
from app.services.email.flows import FLOWS, get_flow
from app.services.email.render import render_step

router = APIRouter(tags=["lifecycle email"])


def _run_response(outcomes: list[EmailOutcome], *, dry_run: bool) -> EmailRunResponse:
    return EmailRunResponse(
        dry_run=dry_run,
        transport=settings.email_transport,
        count=len(outcomes),
        emails=[asdict(outcome) for outcome in outcomes],
    )


@router.get("/flows", response_model=list[EmailFlowRead], summary="List the lifecycle flows", dependencies=AdminOnly)
def list_flows(db: Session = Depends(get_db)) -> list[dict]:
    """Return every flow with its trigger logic, final copy, and sent count."""
    counts = dict(
        db.execute(select(EmailEvent.event_type, func.count()).group_by(EmailEvent.event_type)).all()
    )
    return [{**asdict(flow), "sent_count": counts.get(flow.id, 0)} for flow in FLOWS]


@router.get(
    "/flows/{flow_id}/steps/{step_id}/preview",
    response_model=EmailPreview,
    summary="Render one email exactly as it is sent",
    dependencies=AdminOnly,
)
def preview_step(
    flow_id: str,
    step_id: str,
    customer_id: int | None = Query(default=None, ge=1),
    db: Session = Depends(get_db),
) -> EmailPreview:
    flow = get_flow(flow_id)
    step = flow.step(step_id) if flow else None
    if flow is None or step is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Email step not found")
    name = "Alex"
    if customer_id is not None:
        customer = customers_repo.get_customer(db, customer_id)
        if customer is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Customer not found")
        name = customer.name
    rendered = render_step(step, customer_name=name, customer_id=customer_id)
    return EmailPreview(flow_id=flow.id, step_id=step.id, **asdict(rendered))


@router.get(
    "/events",
    response_model=list[EmailEventRead],
    summary="List sent emails, newest first",
    dependencies=AdminOnly,
)
def list_events(
    skip: SkipParam = 0,
    limit: LimitParam = 50,
    customer_id: int | None = Query(default=None, ge=1),
    db: Session = Depends(get_db),
) -> list[EmailEvent]:
    statement = select(EmailEvent).order_by(EmailEvent.id.desc()).offset(skip).limit(limit)
    if customer_id is not None:
        statement = statement.where(EmailEvent.customer_id == customer_id)
    return list(db.scalars(statement))


@router.post(
    "/run",
    response_model=EmailRunResponse,
    summary="Evaluate triggers and send due emails",
    dependencies=AdminOnly,
)
def run_triggers(
    payload: EmailRunRequest | None = None, db: Session = Depends(get_db)
) -> EmailRunResponse:
    """Scheduled sweep for welcome follow-ups, inactivity nudges and offboarding."""
    payload = payload or EmailRunRequest()
    outcomes = run_due_emails(db, now=payload.now, dry_run=payload.dry_run)
    return _run_response(outcomes, dry_run=payload.dry_run)


@router.post(
    "/feature-update",
    response_model=EmailRunResponse,
    summary="Send the feature update to recently active customers",
    dependencies=AdminOnly,
)
def feature_update(payload: FeatureUpdateRequest, db: Session = Depends(get_db)) -> EmailRunResponse:
    outcomes = send_feature_update(db, campaign_key=payload.campaign_key, dry_run=payload.dry_run)
    return _run_response(outcomes, dry_run=payload.dry_run)


def _set_subscription(db: Session, customer_id: int, token: str, *, subscribed: bool) -> SubscriptionStatus:
    # The same 404 for a bad token and a missing customer, so IDs cannot be probed.
    customer = customers_repo.get_customer(db, customer_id)
    if customer is None or not preferences.verify_token(customer_id, token):
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Invalid unsubscribe link")
    if subscribed:
        customer.email_opt_out_at = None
    elif customer.email_opt_out_at is None:
        customer.email_opt_out_at = datetime.now(timezone.utc)
    db.commit()
    return SubscriptionStatus(customer_id=customer_id, subscribed=customer.email_opt_out_at is None)


@router.post("/unsubscribe", response_model=SubscriptionStatus, summary="Unsubscribe via a signed link")
def unsubscribe(payload: UnsubscribeRequest, db: Session = Depends(get_db)) -> SubscriptionStatus:
    """Stop nudges, tips and announcements. Service emails still send."""
    return _set_subscription(db, payload.customer_id, payload.token, subscribed=False)


@router.post("/resubscribe", response_model=SubscriptionStatus, summary="Undo an unsubscribe")
def resubscribe(payload: UnsubscribeRequest, db: Session = Depends(get_db)) -> SubscriptionStatus:
    return _set_subscription(db, payload.customer_id, payload.token, subscribed=True)


@router.post(
    "/unsubscribe/one-click",
    response_model=SubscriptionStatus,
    summary="RFC 8058 one-click unsubscribe (called by mail clients)",
)
def unsubscribe_one_click(
    c: int = Query(ge=1), t: str = Query(min_length=1), db: Session = Depends(get_db)
) -> SubscriptionStatus:
    return _set_subscription(db, c, t, subscribed=False)
