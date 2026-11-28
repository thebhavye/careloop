"""Lifecycle email trigger tests using an isolated in-memory SQLite database."""

from datetime import datetime, timedelta, timezone
import unittest

from fastapi import HTTPException
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api.v1.customers import create_customer, update_customer
from app.api.v1.emails import list_flows, preview_step
from app.db.base import Base
from app.models import Customer, EmailEvent
from app.schemas.customer import CustomerCreate, CustomerUpdate
from app.services.email.engine import run_due_emails, send_feature_update
from app.services.email.flows import FLOWS
from app.services.email.render import render_step

NOW = datetime(2026, 11, 17, 12, 0, tzinfo=timezone.utc)


def days_ago(days: int) -> datetime:
    return NOW - timedelta(days=days)


class EmailEngineTests(unittest.TestCase):
    def setUp(self) -> None:
        self.engine = create_engine(
            "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
        )
        Base.metadata.create_all(self.engine)
        self.db = Session(self.engine)

    def tearDown(self) -> None:
        self.db.close()
        self.engine.dispose()

    def customer(self, name: str, status: str, *, created: int, active: int | None) -> Customer:
        customer = Customer(
            name=name,
            email=f"{name.lower().replace(' ', '.')}@example.invalid",
            status=status,
            created_at=days_ago(created),
            last_active_at=None if active is None else days_ago(active),
        )
        self.db.add(customer)
        self.db.commit()
        return customer

    def steps_for(self, customer: Customer) -> list[str]:
        rows = self.db.scalars(
            select(EmailEvent).where(EmailEvent.customer_id == customer.id).order_by(EmailEvent.id)
        )
        return [row.step_id for row in rows]

    def test_welcome_steps_follow_signup_age(self) -> None:
        new = self.customer("New Nia", "trialing", created=0, active=0)
        day3 = self.customer("Day Three", "trialing", created=3, active=0)
        day6 = self.customer("Day Six", "active", created=6, active=0)
        old = self.customer("Old Account", "active", created=90, active=1)
        run_due_emails(self.db, now=NOW)
        self.assertEqual(self.steps_for(new), ["welcome-1"])
        self.assertEqual(self.steps_for(day3), ["welcome-1", "welcome-2"])
        self.assertEqual(self.steps_for(day6), ["welcome-1", "welcome-2", "welcome-3"])
        self.assertEqual(self.steps_for(old), [])

    def test_runs_are_idempotent(self) -> None:
        self.customer("Repeat Rae", "trialing", created=3, active=0)
        first = run_due_emails(self.db, now=NOW)
        second = run_due_emails(self.db, now=NOW)
        self.assertEqual(len(first), 2)
        self.assertEqual(second, [])

    def test_dry_run_sends_nothing(self) -> None:
        customer = self.customer("Dry Dana", "trialing", created=0, active=0)
        planned = run_due_emails(self.db, now=NOW, dry_run=True)
        self.assertEqual([item.status for item in planned], ["planned"])
        self.assertEqual(self.steps_for(customer), [])

    def test_inactivity_nudge_then_final_nudge_then_stop(self) -> None:
        quiet = self.customer("Quiet Quinn", "active", created=60, active=15)
        busy = self.customer("Busy Bo", "active", created=60, active=2)
        run_due_emails(self.db, now=NOW)
        self.assertEqual(self.steps_for(quiet), ["nudge-1"])
        self.assertEqual(self.steps_for(busy), [])
        # Six days later: too early for the second nudge.
        run_due_emails(self.db, now=NOW + timedelta(days=6))
        self.assertEqual(self.steps_for(quiet), ["nudge-1"])
        run_due_emails(self.db, now=NOW + timedelta(days=7))
        self.assertEqual(self.steps_for(quiet), ["nudge-1", "nudge-2"])
        run_due_emails(self.db, now=NOW + timedelta(days=60))
        self.assertEqual(self.steps_for(quiet), ["nudge-1", "nudge-2"])

    def test_returning_customer_starts_a_new_quiet_period(self) -> None:
        customer = self.customer("Back Again", "active", created=90, active=20)
        run_due_emails(self.db, now=NOW)
        update_customer(customer.id, CustomerUpdate(touch_activity=True), self.db)
        later = datetime.now(timezone.utc) + timedelta(days=15)
        run_due_emails(self.db, now=later)
        self.assertEqual(self.steps_for(customer), ["nudge-1", "nudge-1"])

    def test_never_active_customer_uses_created_at(self) -> None:
        customer = self.customer("Never Seen", "active", created=30, active=None)
        run_due_emails(self.db, now=NOW)
        self.assertEqual(self.steps_for(customer), ["nudge-1"])

    def test_inactive_and_churned_get_no_nudge_or_welcome(self) -> None:
        inactive = self.customer("Paused Pat", "inactive", created=3, active=40)
        churned = self.customer("Gone Gus", "churned", created=3, active=40)
        run_due_emails(self.db, now=NOW)
        self.assertEqual(self.steps_for(inactive), [])
        self.assertEqual(self.steps_for(churned), ["offboarding-1"])

    def test_offboarding_follow_up_after_seven_days(self) -> None:
        customer = self.customer("Leaving Lee", "churned", created=200, active=30)
        run_due_emails(self.db, now=NOW)
        run_due_emails(self.db, now=NOW + timedelta(days=6))
        self.assertEqual(self.steps_for(customer), ["offboarding-1"])
        run_due_emails(self.db, now=NOW + timedelta(days=7))
        self.assertEqual(self.steps_for(customer), ["offboarding-1", "offboarding-2"])

    def test_feature_update_audience_and_campaign_dedupe(self) -> None:
        recent = self.customer("Recent Ren", "active", created=100, active=5)
        stale = self.customer("Stale Sam", "active", created=100, active=45)
        churned = self.customer("Churned Chi", "churned", created=100, active=5)
        first = send_feature_update(self.db, campaign_key="friday-summary", now=NOW)
        again = send_feature_update(self.db, campaign_key="friday-summary", now=NOW)
        other = send_feature_update(self.db, campaign_key="timeline", now=NOW)
        self.assertEqual([item.customer_id for item in first], [recent.id])
        self.assertEqual(again, [])
        self.assertEqual(len(other), 1)
        self.assertEqual(self.steps_for(stale), [])
        self.assertEqual(self.steps_for(churned), [])

    def test_create_customer_sends_welcome_immediately(self) -> None:
        customer = create_customer(
            CustomerCreate(name="Asha Rao", email="asha@example.invalid"), self.db
        )
        self.assertEqual(self.steps_for(customer), ["welcome-1"])
        event = self.db.scalars(select(EmailEvent)).one()
        self.assertEqual(event.status, "logged")
        self.assertEqual(event.subject, "Your Flowbase workspace is ready")
        with self.assertRaises(HTTPException) as duplicate:
            create_customer(CustomerCreate(name="Asha", email="asha@example.invalid"), self.db)
        self.assertEqual(duplicate.exception.status_code, 409)

    def test_churning_sends_offboarding_once(self) -> None:
        customer = self.customer("Churn Charlie", "active", created=100, active=2)
        update_customer(customer.id, CustomerUpdate(status="churned"), self.db)
        update_customer(customer.id, CustomerUpdate(status="churned"), self.db)
        run_due_emails(self.db)
        self.assertEqual(self.steps_for(customer), ["offboarding-1"])

    def test_copy_is_final_and_layout_is_shared(self) -> None:
        for flow in FLOWS:
            for step in flow.steps:
                rendered = render_step(step, customer_name="Mira <b>Okafor</b>")
                self.assertIn("Hi Mira,", rendered.text)
                self.assertNotIn("{", rendered.text)
                self.assertNotIn("<b>Okafor", rendered.html)
                self.assertIn("— The Flowbase team", rendered.html)
                self.assertLessEqual(len(step.subject), 60)

    def test_flow_listing_and_preview(self) -> None:
        self.customer("Count Cora", "trialing", created=0, active=0)
        run_due_emails(self.db, now=NOW)
        flows = {flow["id"]: flow for flow in list_flows(self.db)}
        self.assertEqual(set(flows), {"welcome", "inactivity_nudge", "feature_update", "offboarding"})
        self.assertEqual(flows["welcome"]["sent_count"], 1)
        preview = preview_step("welcome", "welcome-1", None, self.db)
        self.assertIn("Hi Alex,", preview.text)
        with self.assertRaises(HTTPException):
            preview_step("welcome", "missing", None, self.db)


    def test_sweep_pages_through_customers_without_missing_or_repeating(self) -> None:
        quiet = [self.customer(f"Quiet {i}", "active", created=40, active=20) for i in range(7)]
        outcomes = run_due_emails(self.db, now=NOW, batch_size=2)
        nudged = sorted(o.customer_id for o in outcomes if o.flow_id == "inactivity_nudge")
        self.assertEqual(nudged, sorted(c.id for c in quiet))
        again = run_due_emails(self.db, now=NOW, batch_size=3)
        self.assertEqual([o for o in again if o.flow_id == "inactivity_nudge"], [])


if __name__ == "__main__":
    unittest.main()
