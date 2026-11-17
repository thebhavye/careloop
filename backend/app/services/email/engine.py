"""Trigger evaluation and sending for the lifecycle email flows.

Two entry points fire emails:
- Event triggers (``on_customer_created``, ``on_customer_churned``) run inside
  the API request that causes them.
- ``run_due_emails`` is the scheduled sweep (cron or POST /emails/run). It is
  safe to run as often as you like: every email carries a unique dedupe key.
"""

from __future__ import annotations

import logging
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models import Customer, EmailEvent
from app.services.email.flows import (
    FEATURE_UPDATE_ACTIVE_DAYS,
    INACTIVITY_DAYS,
    WELCOME_WINDOW_DAYS,
    EmailFlow,
    EmailStep,
    get_flow,
)
from app.services.email.render import render_step
from app.services.email.transport import deliver

logger = logging.getLogger(__name__)

ENGAGED_STATUSES = ("trialing", "active")


@dataclass(frozen=True)
class PlannedEmail:
    customer: Customer
    flow: EmailFlow
    step: EmailStep
    dedupe_key: str
    reason: str


@dataclass(frozen=True)
class EmailOutcome:
    customer_id: int
    flow_id: str
    step_id: str
    subject: str
    reason: str
    status: str  # logged, sent, failed, planned (dry run), or duplicate
    event_id: int | None = None


def _aware(value: datetime) -> datetime:
    """SQLite returns naive datetimes; treat them as UTC."""
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def _now(now: datetime | None) -> datetime:
    return _aware(now) if now else datetime.now(timezone.utc)


def _existing(db: Session, keys: list[str]) -> dict[str, EmailEvent]:
    if not keys:
        return {}
    rows = db.scalars(select(EmailEvent).where(EmailEvent.dedupe_key.in_(keys)))
    return {row.dedupe_key: row for row in rows if row.dedupe_key}


def _flow(flow_id: str) -> EmailFlow:
    flow = get_flow(flow_id)
    if flow is None:
        raise LookupError(f"Unknown email flow: {flow_id}")
    return flow


def plan_welcome(db: Session, now: datetime) -> list[PlannedEmail]:
    flow = _flow("welcome")
    cutoff = now - timedelta(days=WELCOME_WINDOW_DAYS)
    customers = db.scalars(
        select(Customer).where(
            Customer.status.in_(ENGAGED_STATUSES), Customer.created_at >= cutoff
        )
    )
    planned = []
    for customer in customers:
        age = now - _aware(customer.created_at)
        for step in flow.steps:
            if age >= timedelta(days=step.delay_days):
                planned.append(
                    PlannedEmail(
                        customer,
                        flow,
                        step,
                        f"welcome:{customer.id}:{step.id}",
                        f"Signed up {age.days} day(s) ago; step is due on day {step.delay_days}.",
                    )
                )
    return planned


def plan_inactivity(db: Session, now: datetime) -> list[PlannedEmail]:
    flow = _flow("inactivity_nudge")
    first, second = flow.steps
    customers = list(db.scalars(select(Customer).where(Customer.status.in_(ENGAGED_STATUSES))))
    quiet = []
    for customer in customers:
        last_seen = _aware(customer.last_active_at or customer.created_at)
        if now - last_seen >= timedelta(days=INACTIVITY_DAYS):
            quiet.append((customer, last_seen))
    first_keys = {
        customer.id: f"inactivity_nudge:{customer.id}:{first.id}:{last_seen.date().isoformat()}"
        for customer, last_seen in quiet
    }
    sent_first = _existing(db, list(first_keys.values()))
    planned = []
    for customer, last_seen in quiet:
        quiet_days = (now - last_seen).days
        period = last_seen.date().isoformat()
        planned.append(
            PlannedEmail(
                customer,
                flow,
                first,
                first_keys[customer.id],
                f"No activity for {quiet_days} days (last seen {period}).",
            )
        )
        earlier = sent_first.get(first_keys[customer.id])
        if earlier and now - _aware(earlier.created_at) >= timedelta(days=second.delay_days):
            planned.append(
                PlannedEmail(
                    customer,
                    flow,
                    second,
                    f"inactivity_nudge:{customer.id}:{second.id}:{period}",
                    f"Still quiet {second.delay_days}+ days after the first nudge (last seen {period}).",
                )
            )
    return planned


def plan_offboarding(db: Session, now: datetime) -> list[PlannedEmail]:
    flow = _flow("offboarding")
    first, second = flow.steps
    customers = list(db.scalars(select(Customer).where(Customer.status == "churned")))
    first_keys = {customer.id: f"offboarding:{customer.id}:{first.id}" for customer in customers}
    sent_first = _existing(db, list(first_keys.values()))
    planned = []
    for customer in customers:
        planned.append(
            PlannedEmail(customer, flow, first, first_keys[customer.id], "Customer status is churned.")
        )
        earlier = sent_first.get(first_keys[customer.id])
        if earlier and now - _aware(earlier.created_at) >= timedelta(days=second.delay_days):
            planned.append(
                PlannedEmail(
                    customer,
                    flow,
                    second,
                    f"offboarding:{customer.id}:{second.id}",
                    f"{second.delay_days}+ days since the cancellation email; still churned.",
                )
            )
    return planned


def plan_feature_update(db: Session, now: datetime, campaign_key: str) -> list[PlannedEmail]:
    flow = _flow("feature_update")
    step = flow.steps[0]
    cutoff = now - timedelta(days=FEATURE_UPDATE_ACTIVE_DAYS)
    customers = db.scalars(
        select(Customer).where(
            Customer.status.in_(ENGAGED_STATUSES), Customer.last_active_at >= cutoff
        )
    )
    return [
        PlannedEmail(
            customer,
            flow,
            step,
            f"feature_update:{campaign_key}:{customer.id}",
            f"Campaign {campaign_key}; active in the last {FEATURE_UPDATE_ACTIVE_DAYS} days.",
        )
        for customer in customers
    ]


def _send(
    db: Session, planned: list[PlannedEmail], *, dry_run: bool, moment: datetime | None = None
) -> list[EmailOutcome]:
    """Send every planned email that has not been sent, one commit per email."""
    already = _existing(db, [item.dedupe_key for item in planned])
    outcomes = []
    for item in planned:
        if item.dedupe_key in already:
            continue
        base = dict(
            customer_id=item.customer.id,
            flow_id=item.flow.id,
            step_id=item.step.id,
            subject=item.step.subject,
            reason=item.reason,
        )
        if dry_run:
            outcomes.append(EmailOutcome(**base, status="planned"))
            continue
        # Claim the dedupe key first so a concurrent run cannot send a second copy.
        event = EmailEvent(
            customer_id=item.customer.id,
            event_type=item.flow.id,
            status="sending",
            step_id=item.step.id,
            subject=item.step.subject,
            trigger_reason=item.reason,
            dedupe_key=item.dedupe_key,
            created_at=moment or datetime.now(timezone.utc),
        )
        db.add(event)
        try:
            db.commit()
        except IntegrityError:
            db.rollback()
            outcomes.append(EmailOutcome(**base, status="duplicate"))
            continue
        rendered = render_step(item.step, customer_name=item.customer.name)
        event.status = deliver(to_email=item.customer.email, rendered=rendered)
        db.commit()
        logger.info(
            "lifecycle_email_processed",
            extra={"flow": item.flow.id, "step": item.step.id, "status": event.status},
        )
        outcomes.append(EmailOutcome(**base, status=event.status, event_id=event.id))
    return outcomes


def run_due_emails(
    db: Session, *, now: datetime | None = None, dry_run: bool = False
) -> list[EmailOutcome]:
    """Scheduled sweep: welcome follow-ups, inactivity nudges, offboarding."""
    moment = _now(now)
    planned = [
        *plan_welcome(db, moment),
        *plan_inactivity(db, moment),
        *plan_offboarding(db, moment),
    ]
    return _send(db, planned, dry_run=dry_run, moment=moment)


def send_feature_update(
    db: Session, *, campaign_key: str, now: datetime | None = None, dry_run: bool = False
) -> list[EmailOutcome]:
    """Manual trigger: one feature announcement per customer per campaign."""
    moment = _now(now)
    return _send(
        db, plan_feature_update(db, moment, campaign_key), dry_run=dry_run, moment=moment
    )


def on_customer_created(db: Session, customer: Customer) -> list[EmailOutcome]:
    """Event trigger: send welcome email 1 as soon as the customer exists."""
    if customer.status not in ENGAGED_STATUSES:
        return []
    flow = _flow("welcome")
    step = flow.steps[0]
    planned = PlannedEmail(
        customer, flow, step, f"welcome:{customer.id}:{step.id}", "Customer created."
    )
    return _send(db, [planned], dry_run=False)


def on_customer_churned(db: Session, customer: Customer) -> list[EmailOutcome]:
    """Event trigger: send the cancellation email when status becomes churned."""
    flow = _flow("offboarding")
    step = flow.steps[0]
    planned = PlannedEmail(
        customer,
        flow,
        step,
        f"offboarding:{customer.id}:{step.id}",
        "Customer status changed to churned.",
    )
    return _send(db, [planned], dry_run=False)
