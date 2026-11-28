"""Unsubscribe links, opt-out suppression, and transactional exceptions."""

from datetime import datetime, timedelta, timezone
import unittest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models import Customer, EmailEvent
from app.services.email.engine import run_due_emails, send_feature_update
from app.services.email.flows import get_flow
from app.services.email.preferences import make_token, verify_token
from app.services.email.render import render_step

NOW = datetime(2026, 11, 17, 12, 0, tzinfo=timezone.utc)


class UnsubscribeTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
        Base.metadata.create_all(self.engine)
        self.db = Session(self.engine)
        self.customer = Customer(
            name="Omar Haddad",
            email="omar@example.invalid",
            status="active",
            created_at=NOW - timedelta(days=30),
            last_active_at=NOW - timedelta(days=20),
        )
        self.db.add(self.customer)
        self.db.commit()

        def override_db():
            yield self.db

        app.dependency_overrides[get_db] = override_db
        self.client = TestClient(app)

    def tearDown(self):
        app.dependency_overrides.clear()
        self.db.close()
        self.engine.dispose()

    def body(self, token=None):
        return {"customer_id": self.customer.id, "token": token or make_token(self.customer.id)}

    def test_tokens_are_bound_to_one_customer(self):
        token = make_token(self.customer.id)
        self.assertTrue(verify_token(self.customer.id, token))
        self.assertFalse(verify_token(self.customer.id + 1, token))
        self.assertFalse(verify_token(self.customer.id, "forged"))

    def test_marketing_emails_carry_link_and_headers_transactional_do_not(self):
        nudge = render_step(get_flow("inactivity_nudge").steps[0], customer_name="Omar", customer_id=self.customer.id)
        self.assertIn("/unsubscribe?c=", nudge.text)
        self.assertIn("Unsubscribe from these emails", nudge.html)
        self.assertIn("/emails/unsubscribe/one-click?", nudge.list_unsubscribe_url)

        welcome = render_step(get_flow("welcome").steps[0], customer_name="Omar", customer_id=self.customer.id)
        self.assertIsNone(welcome.unsubscribe_url)
        self.assertIn("service email", welcome.text)

    def test_unsubscribe_suppresses_nudges_and_updates(self):
        response = self.client.post("/api/v1/emails/unsubscribe", json=self.body())
        self.assertEqual(response.status_code, 200, response.text)
        self.assertFalse(response.json()["subscribed"])

        self.db.refresh(self.customer)
        nudges = [o for o in run_due_emails(self.db, now=NOW) if o.flow_id == "inactivity_nudge"]
        self.assertEqual([o.status for o in nudges], ["suppressed"])
        updates = send_feature_update(self.db, campaign_key="c1", now=NOW)
        self.assertTrue(all(o.status == "suppressed" for o in updates))
        self.assertEqual(self.db.scalar(select(EmailEvent).where(EmailEvent.customer_id == self.customer.id)), None)

    def test_cancellation_confirmation_still_sends_after_opt_out(self):
        self.client.post("/api/v1/emails/unsubscribe", json=self.body())
        response = self.client.patch(f"/api/v1/customers/{self.customer.id}", json={"status": "churned"})
        self.assertEqual(response.status_code, 200, response.text)
        steps = [e.step_id for e in self.db.scalars(select(EmailEvent).where(EmailEvent.customer_id == self.customer.id))]
        self.assertEqual(steps, ["offboarding-1"])

    def test_resubscribe_restores_email(self):
        self.client.post("/api/v1/emails/unsubscribe", json=self.body())
        response = self.client.post("/api/v1/emails/resubscribe", json=self.body())
        self.assertTrue(response.json()["subscribed"])
        self.db.refresh(self.customer)
        nudges = [o for o in run_due_emails(self.db, now=NOW) if o.flow_id == "inactivity_nudge"]
        self.assertEqual([o.status for o in nudges], ["logged"])

    def test_one_click_endpoint_and_bad_tokens(self):
        ok = self.client.post(
            "/api/v1/emails/unsubscribe/one-click",
            params={"c": self.customer.id, "t": make_token(self.customer.id)},
            data={"List-Unsubscribe": "One-Click"},
        )
        self.assertEqual(ok.status_code, 200, ok.text)
        bad = self.client.post("/api/v1/emails/unsubscribe", json=self.body(token="nope"))
        self.assertEqual(bad.status_code, 404)
        missing = self.client.post("/api/v1/emails/unsubscribe", json={"customer_id": 99999, "token": "x"})
        self.assertEqual(missing.status_code, 404)


if __name__ == "__main__":
    unittest.main()
