"""Deterministic LangGraph support workflow tests using in-memory SQLite."""

import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select, func
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models import Conversation, Customer, Message, SupportTicket
from app.services.knowledge.retrieval import RetrievedChunk
from app.services.support.workflow import (
    ESCALATION_ACKNOWLEDGEMENT,
    INSUFFICIENT_KNOWLEDGE_RESPONSE,
    LLM_UNAVAILABLE_RESPONSE,
    answer_question,
)


class DeterministicProvider:
    def __init__(self, response="Grounded response."):
        self.response = response
        self.calls = []

    def complete(self, messages):
        self.calls.append(list(messages))
        if isinstance(self.response, Exception):
            raise self.response
        if isinstance(self.response, list):
            response = self.response[min(len(self.calls) - 1, len(self.response) - 1)]
            if isinstance(response, Exception):
                raise response
            return response
        return self.response


def relevant_retriever(session, query, *, top_k, provider):
    return [
        RetrievedChunk(
            content="The Team plan is $14 per user/month billed annually and includes unlimited projects.",
            source="docs/flowbase/pricing.md",
            metadata={"section": "Team"},
            score=0.82,
        )
    ]


def empty_retriever(session, query, *, top_k, provider):
    return []


class SupportWorkflowTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(
            cls.engine,
            tables=[Customer.__table__, Conversation.__table__, Message.__table__, SupportTicket.__table__],
        )

    @classmethod
    def tearDownClass(cls):
        Base.metadata.drop_all(
            cls.engine,
            tables=[Customer.__table__, Conversation.__table__, Message.__table__, SupportTicket.__table__],
        )
        cls.engine.dispose()

    def setUp(self):
        self.db = Session(self.engine)
        self.customer = Customer(
            name="Support Workflow Customer",
            email=f"support-workflow-{id(self)}@example.invalid",
            status="active",
        )
        self.other_customer = Customer(
            name="Other Customer",
            email=f"other-support-workflow-{id(self)}@example.invalid",
            status="active",
        )
        self.db.add_all([self.customer, self.other_customer])
        self.db.flush()
        self.conversation = Conversation(customer_id=self.customer.id, status="open")
        self.other_conversation = Conversation(customer_id=self.other_customer.id, status="open")
        self.db.add_all([self.conversation, self.other_conversation])
        self.db.commit()

    def tearDown(self):
        self.db.query(Message).filter(
            Message.conversation_id.in_([self.conversation.id, self.other_conversation.id])
        ).delete(synchronize_session=False)
        self.db.query(SupportTicket).filter(
            SupportTicket.customer_id.in_([self.customer.id, self.other_customer.id])
        ).delete(synchronize_session=False)
        self.db.query(Conversation).filter(
            Conversation.id.in_([self.conversation.id, self.other_conversation.id])
        ).delete(synchronize_session=False)
        self.db.query(Customer).filter(
            Customer.id.in_([self.customer.id, self.other_customer.id])
        ).delete(synchronize_session=False)
        self.db.commit()
        self.db.close()

    def run_answer(
        self,
        question,
        *,
        conversation_id=None,
        provider=None,
        retriever=relevant_retriever,
        request_key=None,
    ):
        return answer_question(
            self.db,
            question=question,
            customer_id=self.customer.id,
            conversation_id=conversation_id,
            request_key=request_key,
            llm_provider=provider or DeterministicProvider(),
            retriever=retriever,
        )

    def test_grounded_answer_uses_only_retrieved_citations_and_persists_pair(self):
        provider = DeterministicProvider("The Team plan costs $14 per user/month billed annually.")
        result = self.run_answer("What does Team cost?", provider=provider)

        self.assertEqual(result["answer"], "The Team plan costs $14 per user/month billed annually.")
        self.assertEqual(result["sources"], [{"document": "pricing.md", "section": "Team"}])
        self.assertFalse(result["escalate"])
        messages = self.db.scalars(
            select(Message).where(Message.conversation_id == result["conversation_id"]).order_by(Message.id)
        ).all()
        self.assertEqual([message.role for message in messages], ["customer", "assistant"])
        self.assertEqual(messages[1].metadata_json["sources"], result["sources"])

    def test_feature_and_account_policy_answers_keep_retrieved_sources(self):
        samples = [
            (
                "Does Team include timeline view?",
                "Team includes timeline view.",
                "docs/flowbase/features.md",
                "Timeline view",
            ),
            (
                "When can I cancel an annual subscription?",
                "Cancellation stops the next renewal; annual access remains through the paid year.",
                "docs/flowbase/account-billing.md",
                "Cancellation",
            ),
        ]
        for question, answer, source, section in samples:
            provider = DeterministicProvider(answer)

            def sample_retriever(session, query, *, top_k, provider, source=source, section=section):
                return [RetrievedChunk("Retrieved product policy excerpt.", source, {"section": section}, 0.8)]

            result = self.run_answer(question, provider=provider, retriever=sample_retriever)
            self.assertEqual(result["answer"], answer)
            self.assertEqual(result["sources"], [{"document": source.rsplit("/", 1)[-1], "section": section}])

    def test_missing_or_irrelevant_knowledge_returns_safe_answer_without_llm(self):
        provider = DeterministicProvider()
        result = self.run_answer("Is there a lifetime discount?", provider=provider, retriever=empty_retriever)
        self.assertEqual(result["answer"], INSUFFICIENT_KNOWLEDGE_RESPONSE)
        self.assertEqual(result["sources"], [])
        self.assertEqual(provider.calls, [])

        irrelevant = lambda *args, **kwargs: [
            RetrievedChunk("Unrelated docs", "docs/flowbase/faq.md", {"section": "FAQ"}, 0.1)
        ]
        low_score = self.run_answer("Is it free forever?", retriever=irrelevant)
        self.assertEqual(low_score["answer"], INSUFFICIENT_KNOWLEDGE_RESPONSE)
        self.assertEqual(low_score["sources"], [])

    def test_multi_turn_context_is_loaded_in_chronological_order(self):
        provider = DeterministicProvider(["Team has unlimited projects.", "It is $14 annually per user."])
        first = self.run_answer("How many projects does Team include?", provider=provider)
        second = self.run_answer(
            "What does it cost annually?",
            conversation_id=first["conversation_id"],
            provider=provider,
        )
        second_messages = provider.calls[1]
        self.assertEqual(second["conversation_id"], first["conversation_id"])
        self.assertTrue(any(m["role"] == "user" and "How many projects" in m["content"] for m in second_messages))
        self.assertTrue(any(m["role"] == "assistant" and "unlimited projects" in m["content"] for m in second_messages))
        self.assertEqual(
            [m.role for m in self.db.scalars(select(Message).where(Message.conversation_id == first["conversation_id"]).order_by(Message.id)).all()],
            ["customer", "assistant", "customer", "assistant"],
        )

    def test_missing_and_wrong_owner_conversation_are_rejected(self):
        with self.assertRaisesRegex(LookupError, "Conversation not found"):
            self.run_answer("Question", conversation_id=987654321)
        with self.assertRaisesRegex(PermissionError, "does not belong"):
            answer_question(
                self.db,
                question="Question",
                customer_id=self.customer.id,
                conversation_id=self.other_conversation.id,
                llm_provider=DeterministicProvider(),
                retriever=relevant_retriever,
            )

    def test_explicit_human_request_creates_high_priority_ticket_and_summary(self):
        provider = DeterministicProvider()
        result = self.run_answer(
            "I want to speak to a human agent.",
            conversation_id=self.conversation.id,
            provider=provider,
        )
        ticket = self.db.scalar(select(SupportTicket).where(SupportTicket.conversation_id == self.conversation.id))
        self.assertTrue(result["escalate"])
        self.assertEqual(result["escalation_reason"], "explicit_human_request")
        self.assertEqual(ticket.priority, "high")
        self.assertEqual(ticket.status, "open")
        self.assertIn("I want to speak to a human agent", ticket.conversation_summary)
        self.assertEqual(provider.calls, [])

    def test_strong_frustration_escalates_without_calling_llm(self):
        provider = DeterministicProvider()
        result = self.run_answer(
            "This is ridiculous and I'm fed up.",
            conversation_id=self.conversation.id,
            provider=provider,
        )
        self.assertTrue(result["escalate"])
        self.assertEqual(result["escalation_reason"], "customer_frustration")
        self.assertEqual(provider.calls, [])

    def test_repeated_unresolved_questions_escalate_once(self):
        first = self.run_answer("Does Flowbase support lunar workspaces?", conversation_id=self.conversation.id, retriever=empty_retriever)
        second = self.run_answer("Does Flowbase support lunar workspaces?", conversation_id=self.conversation.id, retriever=empty_retriever)
        third = self.run_answer("Does Flowbase support lunar workspaces?", conversation_id=self.conversation.id, retriever=empty_retriever)
        self.assertFalse(first["escalate"])
        self.assertEqual(second["escalation_reason"], "repeated_unresolved_attempt")
        self.assertEqual(second["answer"], ESCALATION_ACKNOWLEDGEMENT)
        # Once a person owns the conversation, further messages are relayed to them.
        self.assertIsNone(third["answer"])
        self.assertFalse(third["escalate"])
        self.assertTrue(third["handoff"]["active"])
        self.assertEqual(self.db.scalar(select(func.count()).select_from(SupportTicket).where(SupportTicket.conversation_id == self.conversation.id)), 1)

    def test_sensitive_request_with_insufficient_docs_escalates(self):
        result = self.run_answer("Please cancel my subscription now.", retriever=empty_retriever)
        self.assertTrue(result["escalate"])
        self.assertEqual(result["escalation_reason"], "sensitive_request_without_documentation")

    def test_repeated_llm_failures_escalate_with_safe_fallback(self):
        failed = DeterministicProvider(TimeoutError("mock timeout"))
        first = self.run_answer("Explain the Team plan price.", conversation_id=self.conversation.id, provider=failed)
        second = self.run_answer("Explain the Team plan price.", conversation_id=self.conversation.id, provider=failed)
        self.assertEqual(first["answer"], LLM_UNAVAILABLE_RESPONSE)
        self.assertFalse(first["escalate"])
        self.assertTrue(second["escalate"])
        self.assertEqual(second["escalation_reason"], "repeated_provider_failure")

    def test_retrieval_failure_returns_safe_fallback_then_escalates_on_repeat(self):
        def failed_retriever(*args, **kwargs):
            raise RuntimeError("embedding service unavailable")

        first = self.run_answer("Question?", conversation_id=self.conversation.id, retriever=failed_retriever)
        second = self.run_answer("Question?", conversation_id=self.conversation.id, retriever=failed_retriever)
        self.assertEqual(first["answer"], "I can't access the Flowbase knowledge base right now. Please try again shortly.")
        self.assertFalse(first["escalate"])
        self.assertTrue(second["escalate"])
        self.assertEqual(second["escalation_reason"], "repeated_provider_failure")

    def test_idempotency_key_prevents_duplicate_message_persistence(self):
        provider = DeterministicProvider("The Team plan is $14 annually per user.")
        first = self.run_answer("What does Team cost?", provider=provider, request_key="request-1")
        second = self.run_answer("What does Team cost?", provider=provider, request_key="request-1")
        self.assertEqual(first, second)
        self.assertEqual(len(provider.calls), 1)
        self.assertEqual(self.db.scalar(select(func.count()).select_from(Message).where(Message.request_key == "request-1")), 2)

    def test_idempotency_key_cannot_be_reused_for_different_question(self):
        self.run_answer("First question?", provider=DeterministicProvider(), request_key="request-2")
        with self.assertRaisesRegex(ValueError, "different question"):
            self.run_answer("Another question?", provider=DeterministicProvider(), request_key="request-2")

    def test_idempotency_key_cannot_be_reused_by_another_customer(self):
        self.run_answer("First question?", provider=DeterministicProvider(), request_key="request-3")
        with self.assertRaisesRegex(ValueError, "different customer"):
            answer_question(
                self.db,
                question="First question?",
                customer_id=self.other_customer.id,
                request_key="request-3",
                llm_provider=DeterministicProvider(),
                retriever=relevant_retriever,
            )

    def test_answer_api_returns_citations_and_reuses_idempotent_result(self):
        def override_db():
            yield self.db

        provider = DeterministicProvider("Team has unlimited projects.")
        app.dependency_overrides[get_db] = override_db
        try:
            with patch("app.services.support.workflow.retrieve", side_effect=relevant_retriever), patch(
                "app.services.support.workflow.get_chat_provider", return_value=provider
            ):
                client = TestClient(app)
                payload = {"question": "What does Team include?", "customer_id": self.customer.id}
                headers = {"Idempotency-Key": "api-test-request"}
                first = client.post("/api/v1/answer", json=payload, headers=headers)
                second = client.post("/api/v1/answer", json=payload, headers=headers)
            self.assertEqual(first.status_code, 200, first.text)
            self.assertEqual(first.json(), second.json())
            self.assertEqual(first.json()["sources"], [{"document": "pricing.md", "section": "Team"}])
            self.assertEqual(len(provider.calls), 1)
        finally:
            app.dependency_overrides.clear()

    def test_answer_api_maps_invalid_references_and_database_unavailability(self):
        def override_db():
            yield self.db

        app.dependency_overrides[get_db] = override_db
        try:
            response = TestClient(app).post(
                "/api/v1/answer",
                json={
                    "question": "What is the price?",
                    "customer_id": self.customer.id,
                    "conversation_id": 999999,
                },
            )
            self.assertEqual(response.status_code, 404)

            mismatch = TestClient(app).post(
                "/api/v1/answer",
                json={
                    "question": "What is the price?",
                    "customer_id": self.customer.id,
                    "conversation_id": self.other_conversation.id,
                },
            )
            self.assertEqual(mismatch.status_code, 422)
        finally:
            app.dependency_overrides.clear()

        class UnavailableSession:
            def get(self, *args, **kwargs):
                raise OperationalError("SELECT", {}, RuntimeError("database offline"))

            def rollback(self):
                return None

        def unavailable_db():
            yield UnavailableSession()

        app.dependency_overrides[get_db] = unavailable_db
        try:
            unavailable = TestClient(app).post(
                "/api/v1/answer",
                json={"question": "What is the price?", "customer_id": self.customer.id},
            )
            self.assertEqual(unavailable.status_code, 503)
            self.assertEqual(unavailable.json(), {"detail": "Database unavailable"})
        finally:
            app.dependency_overrides.clear()


if __name__ == "__main__":
    unittest.main()
