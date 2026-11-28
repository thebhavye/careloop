"""Staff endpoints require the admin key when one is configured; customer ones never do."""

import dataclasses
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api import security
from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models import Conversation, Customer
from app.services.email.preferences import make_token

KEY = "test-admin-key-123"


class AdminSecurityTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
        Base.metadata.create_all(self.engine)
        self.db = Session(self.engine)
        self.customer = Customer(name="Ana Silva", email="ana@example.invalid", status="active")
        self.db.add(self.customer)
        self.db.flush()
        self.conversation = Conversation(customer_id=self.customer.id, status="open")
        self.db.add(self.conversation)
        self.db.commit()

        def override_db():
            yield self.db

        app.dependency_overrides[get_db] = override_db
        self.client = TestClient(app)
        self.settings_patch = patch.object(
            security, "settings", dataclasses.replace(security.settings, careloop_admin_api_key=KEY)
        )
        self.settings_patch.start()

    def tearDown(self):
        self.settings_patch.stop()
        app.dependency_overrides.clear()
        self.db.close()
        self.engine.dispose()

    def staff_requests(self):
        c = self.conversation.id
        return [
            ("get", "/api/v1/customers", None),
            ("get", "/api/v1/tickets", None),
            ("patch", "/api/v1/tickets/1", {"status": "resolved"}),
            ("get", "/api/v1/conversations", None),
            ("get", f"/api/v1/conversations/{c}", None),
            ("post", f"/api/v1/conversations/{c}/messages", {"role": "agent", "content": "hi"}),
            ("get", "/api/v1/emails/flows", None),
            ("get", "/api/v1/emails/events", None),
            ("post", "/api/v1/emails/run", {"dry_run": True}),
        ]

    def test_staff_endpoints_reject_missing_or_wrong_key(self):
        for method, path, body in self.staff_requests():
            for headers in ({}, {"X-Careloop-Admin-Key": "wrong"}):
                response = self.client.request(method.upper(), path, json=body, headers=headers)
                self.assertEqual(response.status_code, 401, f"{method} {path} {headers}")

    def test_staff_endpoints_accept_the_key(self):
        response = self.client.get("/api/v1/customers", headers={"X-Careloop-Admin-Key": KEY})
        self.assertEqual(response.status_code, 200)

    def test_customer_endpoints_stay_public(self):
        updates = self.client.get(
            f"/api/v1/conversations/{self.conversation.id}/updates", params={"customer_id": self.customer.id}
        )
        self.assertEqual(updates.status_code, 200)
        unsubscribe = self.client.post(
            "/api/v1/emails/unsubscribe",
            json={"customer_id": self.customer.id, "token": make_token(self.customer.id)},
        )
        self.assertEqual(unsubscribe.status_code, 200)
        self.assertEqual(self.client.get("/health").status_code in (200, 503), True)


if __name__ == "__main__":
    unittest.main()
