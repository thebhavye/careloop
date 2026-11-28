"""Sentiment scorer and sentiment-based escalation."""

import unittest

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.db.base import Base
from app.models import Conversation, Customer, Message, SupportTicket
from app.services.support.signals import sentiment_label, sentiment_score
from app.services.support.workflow import answer_question


class Provider:
    def __init__(self):
        self.calls = 0

    def complete(self, messages):
        self.calls += 1
        return "Here is what the docs say."


def no_docs(session, query, *, top_k, provider):
    return []


class SentimentScoreTests(unittest.TestCase):
    def test_neutral_questions_score_zero(self):
        self.assertEqual(sentiment_score("How much does the Team plan cost?"), 0.0)

    def test_positive_and_negative(self):
        self.assertGreater(sentiment_score("Thanks, that worked perfectly!"), 0.3)
        self.assertLess(sentiment_score("The export is broken again and I lost my data"), -0.5)

    def test_negation_flips_positive_words(self):
        self.assertLess(sentiment_score("This is not helpful"), -0.3)

    def test_emphasis_amplifies_negativity(self):
        calm = sentiment_score("this is broken again")
        shouted = sentiment_score("THIS IS BROKEN AGAIN!!")
        self.assertLess(shouted, calm)

    def test_score_is_bounded(self):
        score = sentiment_score("worst awful terrible horrible useless broken " * 5)
        self.assertGreaterEqual(score, -1.0)

    def test_labels(self):
        self.assertEqual(sentiment_label(-0.6), "negative")
        self.assertEqual(sentiment_label(0.0), "neutral")
        self.assertEqual(sentiment_label(0.5), "positive")


class SentimentEscalationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
        cls.tables = [Customer.__table__, Conversation.__table__, Message.__table__, SupportTicket.__table__]
        Base.metadata.create_all(cls.engine, tables=cls.tables)

    @classmethod
    def tearDownClass(cls):
        Base.metadata.drop_all(cls.engine, tables=cls.tables)
        cls.engine.dispose()

    def setUp(self):
        self.db = Session(self.engine)
        self.customer = Customer(name="Dana Lee", email=f"sentiment-{id(self)}@example.invalid", status="active")
        self.db.add(self.customer)
        self.db.commit()

    def tearDown(self):
        for model in (Message, SupportTicket, Conversation, Customer):
            self.db.query(model).delete(synchronize_session=False)
        self.db.commit()
        self.db.close()

    def ask(self, question, conversation_id=None):
        return answer_question(
            self.db,
            question=question,
            customer_id=self.customer.id,
            conversation_id=conversation_id,
            llm_provider=Provider(),
            retriever=no_docs,
        )

    def test_two_negative_messages_in_a_row_escalate_without_keywords(self):
        first = self.ask("My board stopped working after the update")
        self.assertFalse(first["escalate"])
        second = self.ask("It still doesn't work and the export is broken again", first["conversation_id"])
        self.assertTrue(second["escalate"])
        self.assertEqual(second["escalation_reason"], "negative_sentiment")
        ticket = self.db.scalar(select(SupportTicket).where(SupportTicket.conversation_id == first["conversation_id"]))
        mood = ticket.handoff_summary["mood"]
        self.assertEqual(mood["label"], "frustrated")
        self.assertEqual(len(mood["sentiment_trend"]), 2)
        self.assertLess(mood["sentiment_trend"][-1], -0.5)

    def test_one_negative_message_does_not_escalate(self):
        first = self.ask("How do I invite a teammate?")
        second = self.ask("It still doesn't work and the export is broken again", first["conversation_id"])
        self.assertNotEqual(second["escalation_reason"], "negative_sentiment")

    def test_customer_message_stores_its_sentiment(self):
        result = self.ask("The export is broken again")
        message = self.db.scalar(
            select(Message).where(Message.conversation_id == result["conversation_id"], Message.role == "customer")
        )
        self.assertLess(message.metadata_json["sentiment"], 0)


if __name__ == "__main__":
    unittest.main()
