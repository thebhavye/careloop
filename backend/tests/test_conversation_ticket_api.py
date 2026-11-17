"""Focused endpoint tests using an isolated in-memory SQLite database."""

from datetime import datetime, timedelta, timezone
import unittest

from fastapi import HTTPException
from pydantic import ValidationError
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api.v1.conversations import (
    add_conversation_message,
    get_conversation,
)
from app.api.v1.tickets import create_support_ticket, get_support_ticket, update_support_ticket
from app.db.base import Base
from app.models import Conversation, Customer, Message
from app.schemas.conversation import ConversationDetail, ConversationMessageCreate
from app.schemas.support_ticket import SupportTicketCreate, SupportTicketDetail, SupportTicketUpdate


class ConversationTicketApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(cls.engine)

    @classmethod
    def tearDownClass(cls) -> None:
        Base.metadata.drop_all(cls.engine)
        cls.engine.dispose()

    def setUp(self) -> None:
        self.db = Session(self.engine)
        self.customer = Customer(
            name="API Test Customer",
            email=f"api-test-{id(self)}@example.invalid",
            status="active",
        )
        self.db.add(self.customer)
        self.db.flush()
        self.conversation = Conversation(
            customer_id=self.customer.id,
            status="open",
            created_at=datetime(2000, 1, 1, tzinfo=timezone.utc),
            updated_at=datetime(2000, 1, 1, tzinfo=timezone.utc),
        )
        self.db.add(self.conversation)
        self.db.flush()
        self.db.commit()

    def tearDown(self) -> None:
        self.db.rollback()
        self.db.close()

    def test_conversation_detail_includes_customer_and_chronological_messages(self) -> None:
        base = datetime(2026, 1, 1, tzinfo=timezone.utc)
        later = Message(
            conversation_id=self.conversation.id,
            role="agent",
            content="Second",
            created_at=base + timedelta(minutes=2),
        )
        earlier = Message(
            conversation_id=self.conversation.id,
            role="customer",
            content="First",
            created_at=base,
        )
        self.db.add_all([later, earlier])
        self.db.commit()

        result = get_conversation(self.conversation.id, self.db)
        detail = ConversationDetail.model_validate(result)

        self.assertEqual(detail.customer.email, self.customer.email)
        self.assertEqual([message.content for message in detail.messages], ["First", "Second"])

    def test_message_creation_persists_and_returns_created_message(self) -> None:
        original_updated_at = self.conversation.updated_at
        payload = ConversationMessageCreate(role="customer", content="Hello")

        result = add_conversation_message(self.conversation.id, payload, self.db)

        self.assertGreater(result.id, 0)
        self.assertEqual(result.conversation_id, self.conversation.id)
        self.assertEqual(result.role, "customer")
        self.assertEqual(self.db.get(Message, result.id).content, "Hello")
        self.db.refresh(self.conversation)
        self.assertGreater(self.conversation.updated_at, original_updated_at)

    def test_invalid_message_role_is_rejected(self) -> None:
        with self.assertRaises(ValidationError):
            ConversationMessageCreate.model_validate(
                {"role": "bot", "content": "Invalid role"}
            )

    def test_missing_conversation_and_ticket_return_404(self) -> None:
        with self.assertRaises(HTTPException) as missing_conversation:
            get_conversation(987654321, self.db)
        self.assertEqual(missing_conversation.exception.status_code, 404)

        with self.assertRaises(HTTPException) as missing_ticket:
            get_support_ticket(987654321, self.db)
        self.assertEqual(missing_ticket.exception.status_code, 404)

        with self.assertRaises(HTTPException) as missing_message_parent:
            add_conversation_message(
                987654321,
                ConversationMessageCreate(role="agent", content="Reply"),
                self.db,
            )
        self.assertEqual(missing_message_parent.exception.status_code, 404)

    def test_ticket_creation_and_retrieval_include_customer(self) -> None:
        payload = SupportTicketCreate(
            customer_id=self.customer.id,
            conversation_id=self.conversation.id,
            status="open",
            priority="high",
        )

        created = create_support_ticket(payload, self.db)
        detail = SupportTicketDetail.model_validate(
            get_support_ticket(created.id, self.db)
        )

        self.assertEqual(detail.customer.id, self.customer.id)
        self.assertEqual(detail.conversation_id, self.conversation.id)
        self.assertEqual(detail.priority, "high")

    def test_ticket_can_be_created_without_a_conversation(self) -> None:
        payload = SupportTicketCreate(
            customer_id=self.customer.id,
            status="waiting",
            priority="low",
        )

        ticket = create_support_ticket(payload, self.db)

        self.assertIsNone(ticket.conversation_id)

    def test_invalid_ticket_values_and_references_are_rejected(self) -> None:
        with self.assertRaises(ValidationError):
            SupportTicketCreate.model_validate(
                {"customer_id": self.customer.id, "status": "new", "priority": "critical"}
            )

        missing_customer = SupportTicketCreate(
            customer_id=987654321,
            status="open",
            priority="normal",
        )
        with self.assertRaises(HTTPException) as customer_error:
            create_support_ticket(missing_customer, self.db)
        self.assertEqual(customer_error.exception.status_code, 404)

        missing_conversation = SupportTicketCreate(
            customer_id=self.customer.id,
            conversation_id=987654321,
            status="open",
            priority="normal",
        )
        with self.assertRaises(HTTPException) as conversation_error:
            create_support_ticket(missing_conversation, self.db)
        self.assertEqual(conversation_error.exception.status_code, 404)

        other_customer = Customer(
            name="Another API Test Customer",
            email=f"api-test-other-{id(self)}@example.invalid",
            status="active",
        )
        self.db.add(other_customer)
        self.db.flush()
        mismatched_conversation = SupportTicketCreate(
            customer_id=other_customer.id,
            conversation_id=self.conversation.id,
            status="open",
            priority="normal",
        )
        with self.assertRaises(HTTPException) as mismatch_error:
            create_support_ticket(mismatched_conversation, self.db)
        self.assertEqual(mismatch_error.exception.status_code, 422)


    def test_patch_ticket_updates_status_and_priority(self) -> None:
        payload = SupportTicketCreate(
            customer_id=self.customer.id,
            status="open",
            priority="normal",
        )
        ticket = create_support_ticket(payload, self.db)
        self.assertEqual(ticket.status, "open")
        self.assertEqual(ticket.priority, "normal")

        updated = update_support_ticket(
            ticket.id,
            SupportTicketUpdate(status="in_progress", priority="high"),
            self.db,
        )
        self.assertEqual(updated.status, "in_progress")
        self.assertEqual(updated.priority, "high")
        # customer is populated in the detail response
        self.assertEqual(updated.customer.id, self.customer.id)

    def test_patch_ticket_partial_update_only_changes_given_field(self) -> None:
        payload = SupportTicketCreate(
            customer_id=self.customer.id,
            status="open",
            priority="urgent",
        )
        ticket = create_support_ticket(payload, self.db)

        updated = update_support_ticket(
            ticket.id,
            SupportTicketUpdate(status="resolved"),
            self.db,
        )
        # priority unchanged
        self.assertEqual(updated.priority, "urgent")
        self.assertEqual(updated.status, "resolved")

    def test_patch_ticket_missing_id_returns_404(self) -> None:
        with self.assertRaises(HTTPException) as ctx:
            update_support_ticket(987654321, SupportTicketUpdate(status="resolved"), self.db)
        self.assertEqual(ctx.exception.status_code, 404)

    def test_patch_ticket_invalid_status_rejected_by_schema(self) -> None:
        with self.assertRaises(ValidationError):
            SupportTicketUpdate.model_validate({"status": "deleted"})

    def test_ticket_escalation_fields_round_trip(self) -> None:
        """escalation_reason and conversation_summary survive create → read."""
        from app.repositories import support_tickets as repo
        ticket = repo.create_support_ticket(
            self.db,
            customer_id=self.customer.id,
            conversation_id=None,
            status="open",
            priority="high",
            escalation_reason="explicit_human_request",
            conversation_summary="Customer asked to speak with a person.",
        )
        detail = SupportTicketDetail.model_validate(
            get_support_ticket(ticket.id, self.db)
        )
        self.assertEqual(detail.escalation_reason, "explicit_human_request")
        self.assertEqual(detail.conversation_summary, "Customer asked to speak with a person.")


if __name__ == "__main__":
    unittest.main()
