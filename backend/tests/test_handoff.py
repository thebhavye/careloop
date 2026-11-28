"""End-to-end human handoff loop: escalate, relay, agent joins, resolve, bot returns."""

import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models import Conversation, Customer, Message, SupportTicket
from app.services.knowledge.retrieval import RetrievedChunk


class RecordingProvider:
    def __init__(self, response="The Team plan is $14 per user/month billed annually."):
        self.response = response
        self.calls = 0

    def complete(self, messages):
        self.calls += 1
        return self.response


def pricing_retriever(session, query, *, top_k, provider):
    return [
        RetrievedChunk(
            content="The Team plan is $14 per user/month billed annually.",
            source="docs/flowbase/pricing.md",
            metadata={"section": "Team"},
            score=0.82,
        )
    ]


class HandoffLoopTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.engine = create_engine(
            "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
        )
        cls.tables = [Customer.__table__, Conversation.__table__, Message.__table__, SupportTicket.__table__]
        Base.metadata.create_all(cls.engine, tables=cls.tables)

    @classmethod
    def tearDownClass(cls):
        Base.metadata.drop_all(cls.engine, tables=cls.tables)
        cls.engine.dispose()

    def setUp(self):
        self.db = Session(self.engine)
        self.customer = Customer(name="Priya Raman", email=f"handoff-{id(self)}@example.invalid", status="active")
        self.other = Customer(name="Someone Else", email=f"handoff-other-{id(self)}@example.invalid", status="active")
        self.db.add_all([self.customer, self.other])
        self.db.commit()

        def override_db():
            yield self.db

        app.dependency_overrides[get_db] = override_db
        self.provider = RecordingProvider()
        self.patches = [
            patch("app.services.support.workflow.retrieve", side_effect=pricing_retriever),
            patch("app.services.support.workflow.get_chat_provider", return_value=self.provider),
        ]
        for p in self.patches:
            p.start()
        self.client = TestClient(app)

    def tearDown(self):
        for p in self.patches:
            p.stop()
        app.dependency_overrides.clear()
        for model in (Message, SupportTicket, Conversation, Customer):
            self.db.query(model).delete(synchronize_session=False)
        self.db.commit()
        self.db.close()

    # ── helpers ──

    def ask(self, question, conversation_id=None, key=None):
        headers = {"Idempotency-Key": key} if key else {}
        response = self.client.post(
            "/api/v1/answer",
            json={"question": question, "customer_id": self.customer.id, "conversation_id": conversation_id},
            headers=headers,
        )
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()

    def updates(self, conversation_id, after_id=0, customer_id=None):
        return self.client.get(
            f"/api/v1/conversations/{conversation_id}/updates",
            params={"customer_id": customer_id or self.customer.id, "after_id": after_id},
        )

    def escalate(self):
        first = self.ask("How much is the Team plan?")
        conversation_id = first["conversation_id"]
        escalated = self.ask("This is ridiculous, I want to talk to a person", conversation_id)
        return conversation_id, escalated

    def ticket(self, conversation_id):
        self.db.expire_all()
        return self.db.scalar(select(SupportTicket).where(SupportTicket.conversation_id == conversation_id))

    # ── tests ──

    def test_escalation_stores_structured_summary_and_returns_handoff_state(self):
        conversation_id, escalated = self.escalate()

        self.assertTrue(escalated["escalate"])
        self.assertEqual(escalated["handoff"]["status"], "open")
        self.assertTrue(escalated["handoff"]["active"])
        self.assertFalse(escalated["handoff"]["agent_joined"])

        summary = self.ticket(conversation_id).handoff_summary
        self.assertEqual(summary["reason"], "explicit_human_request")
        self.assertIn("How much is the Team plan?", summary["headline"])
        self.assertEqual(summary["customer"]["name"], "Priya Raman")
        self.assertEqual(summary["mood"]["label"], "frustrated")
        self.assertIn("ridiculous", summary["mood"]["signals"])
        self.assertEqual(len(summary["attempts"]), 1)
        self.assertEqual(summary["attempts"][0]["outcome"], "success")
        self.assertEqual(summary["attempts"][0]["sources"], ["pricing.md"])
        self.assertTrue(summary["suggested_opening"].startswith("Hi Priya"))
        self.assertIn("I want to talk to a person", self.ticket(conversation_id).conversation_summary)

    def test_messages_during_handoff_are_relayed_without_an_ai_answer(self):
        conversation_id, _ = self.escalate()
        calls_before = self.provider.calls

        relayed = self.ask("Also, my invoice shows two charges", conversation_id, key="relay-1")
        retried = self.ask("Also, my invoice shows two charges", conversation_id, key="relay-1")

        self.assertIsNone(relayed["answer"])
        self.assertFalse(relayed["escalate"])
        self.assertTrue(relayed["handoff"]["active"])
        self.assertEqual(relayed, retried)
        self.assertEqual(self.provider.calls, calls_before)
        roles = [m.role for m in self.db.scalars(
            select(Message).where(Message.conversation_id == conversation_id).order_by(Message.id)
        )]
        self.assertEqual(roles, ["customer", "assistant", "customer", "assistant", "customer"])

    def test_first_agent_reply_announces_agent_and_claims_ticket(self):
        conversation_id, _ = self.escalate()

        for text in ("Hi Priya, I've read everything. Looking now.", "Found it, fixing the double charge."):
            response = self.client.post(
                f"/api/v1/conversations/{conversation_id}/messages",
                json={"role": "agent", "content": text, "author_name": "Sam"},
            )
            self.assertEqual(response.status_code, 201, response.text)
            self.assertEqual(response.json()["author_name"], "Sam")

        self.assertEqual(self.ticket(conversation_id).status, "in_progress")
        body = self.updates(conversation_id).json()
        self.assertEqual([m["role"] for m in body["messages"]], ["system", "agent", "agent"])
        self.assertIn("Sam from the Flowbase team joined", body["messages"][0]["content"])
        self.assertEqual(body["handoff"]["agent_name"], "Sam")
        self.assertTrue(body["handoff"]["agent_joined"])

        after = body["messages"][1]["id"]
        later = self.updates(conversation_id, after_id=after).json()
        self.assertEqual([m["content"] for m in later["messages"]], ["Found it, fixing the double charge."])

    def test_updates_hide_conversations_from_other_customers(self):
        conversation_id, _ = self.escalate()
        self.assertEqual(self.updates(conversation_id, customer_id=self.other.id).status_code, 404)
        self.assertEqual(self.updates(987654).status_code, 404)

    def test_customer_reply_moves_waiting_ticket_back_to_in_progress(self):
        conversation_id, _ = self.escalate()
        ticket = self.ticket(conversation_id)
        self.client.patch(f"/api/v1/tickets/{ticket.id}", json={"status": "waiting"})
        self.ask("Here's the invoice number: 1042", conversation_id)
        self.assertEqual(self.ticket(conversation_id).status, "in_progress")

    def test_resolving_announces_it_and_hands_the_chat_back_to_the_assistant(self):
        conversation_id, _ = self.escalate()
        self.client.post(
            f"/api/v1/conversations/{conversation_id}/messages",
            json={"role": "agent", "content": "All sorted.", "author_name": "Sam"},
        )
        ticket = self.ticket(conversation_id)
        response = self.client.patch(f"/api/v1/tickets/{ticket.id}", json={"status": "resolved"})
        self.assertEqual(response.status_code, 200, response.text)
        self.assertIsNotNone(response.json()["handoff_summary"])

        body = self.updates(conversation_id).json()
        self.assertIn("Sam marked this as resolved", body["messages"][-1]["content"])
        self.assertFalse(body["handoff"]["active"])

        calls_before = self.provider.calls
        back = self.ask("How much is the Team plan again?", conversation_id)
        self.assertIsNotNone(back["answer"])
        self.assertEqual(self.provider.calls, calls_before + 1)

    def test_resolved_chat_does_not_re_escalate_on_old_failures(self):
        conversation_id = self.ask("How much is the Team plan?")["conversation_id"]
        with patch("app.services.support.workflow.retrieve", return_value=[]):
            self.ask("Does Flowbase support lunar workspaces?", conversation_id)
            self.ask("Does Flowbase support lunar workspaces?", conversation_id)  # escalates
        ticket = self.ticket(conversation_id)
        self.client.patch(f"/api/v1/tickets/{ticket.id}", json={"status": "resolved"})
        with patch("app.services.support.workflow.retrieve", return_value=[]):
            after = self.ask("Is there a Mars plan?", conversation_id)
        self.assertFalse(after["escalate"])
        self.assertFalse(after["handoff"])

    def test_headline_uses_the_latest_substantive_message(self):
        conversation_id = self.ask("How much is the Team plan?")["conversation_id"]
        self.ask("I was charged twice this month and it is ridiculous", conversation_id)
        summary = self.ticket(conversation_id).handoff_summary
        self.assertIn("charged twice", summary["headline"])

    def test_resolving_twice_posts_one_announcement(self):
        conversation_id, _ = self.escalate()
        ticket = self.ticket(conversation_id)
        self.client.patch(f"/api/v1/tickets/{ticket.id}", json={"status": "resolved"})
        # Resolving twice does not post a second announcement.
        self.client.patch(f"/api/v1/tickets/{ticket.id}", json={"status": "resolved"})
        systems = [m for m in self.updates(conversation_id).json()["messages"] if m["role"] == "system"]
        self.assertEqual(len(systems), 1)


if __name__ == "__main__":
    unittest.main()
