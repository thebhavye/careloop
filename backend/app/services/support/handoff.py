"""Human handoff: the structured summary an agent reads, and the live handoff state.

The summary is built deterministically from the stored conversation, so it is
always available at escalation time, costs no tokens, and cannot be talked into
leaving something out. It answers the four questions an agent has when picking
up a chat: who is this, what do they need, what has already been tried, and how
are they feeling.
"""

from __future__ import annotations

import re
from datetime import datetime
from typing import Any

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.models import Conversation, Customer, Message, SupportTicket
from app.services.support.signals import (
    FRUSTRATION,
    HUMAN_REQUEST,
    URGENT_TERMS,
    sentiment_label,
    sentiment_score,
)

SUMMARY_VERSION = 1
MAX_ATTEMPTS = 5
DEFAULT_AGENT_NAME = "A Flowbase teammate"

REASON_LABELS: dict[str, str] = {
    "explicit_human_request": "Asked for a person",
    "customer_frustration": "Frustrated with the assistant",
    "negative_sentiment": "Getting more upset with each message",
    "sensitive_request_without_documentation": "Needs an account change the assistant can't make",
    "repeated_unresolved_attempt": "The docs didn't answer this, twice",
    "repeated_provider_failure": "The assistant failed on repeated tries",
}

NEXT_STEPS: dict[str, str] = {
    "explicit_human_request": (
        "They asked for a person, not another bot answer. Answer the question "
        "directly and stay with them until it's sorted."
    ),
    "customer_frustration": (
        "Acknowledge the frustration first, then fix the specific problem. "
        "Don't resend the doc links the assistant already gave."
    ),
    "negative_sentiment": (
        "Their last messages were consistently negative. Open by naming the "
        "problem in your own words so they know it was heard, then fix it."
    ),
    "sensitive_request_without_documentation": (
        "This needs an account action (billing, cancellation, data or access). "
        "Confirm they own the workspace, then make the change for them."
    ),
    "repeated_unresolved_attempt": (
        "The knowledge base has a gap here. Answer from product knowledge, then "
        "flag the missing doc so the assistant can answer next time."
    ),
    "repeated_provider_failure": (
        "The AI service failed, so this question was never actually answered. "
        "Start from the customer's question, not from the assistant's replies."
    ),
}

OUTCOME_LABELS: dict[str, str] = {
    "success": "answered from the docs",
    "insufficient_knowledge": "no matching documentation",
    "retrieval_unavailable": "knowledge base unavailable",
    "llm_unavailable": "AI service unavailable",
    "escalation": "escalated",
    "escalated": "escalated",
}
UNRESOLVED_OUTCOMES = {"insufficient_knowledge", "retrieval_unavailable", "llm_unavailable"}


def _clip(text: str, limit: int) -> str:
    text = " ".join(text.split())
    return text if len(text) <= limit else text[: limit - 1].rstrip() + "…"


def _first_name(name: str) -> str:
    return name.split()[0] if name.strip() else "there"


def _iso(value: datetime | None) -> str | None:
    return value.isoformat() if value is not None else None


def _attempts(history: list[Message]) -> list[dict[str, Any]]:
    """Pair each customer message with the assistant reply that followed it."""
    attempts: list[dict[str, Any]] = []
    pending_question: str | None = None
    for message in history:
        if message.role == "customer":
            pending_question = message.content
        elif message.role == "assistant" and pending_question is not None:
            metadata = message.metadata_json if isinstance(message.metadata_json, dict) else {}
            status = str(metadata.get("answer_status", "success"))
            sources = metadata.get("sources") or []
            attempts.append(
                {
                    "question": _clip(pending_question, 200),
                    "outcome": status,
                    "outcome_label": OUTCOME_LABELS.get(status, status.replace("_", " ")),
                    "sources": [
                        str(source.get("document"))
                        for source in sources
                        if isinstance(source, dict) and source.get("document")
                    ],
                }
            )
            pending_question = None
    return attempts[-MAX_ATTEMPTS:]


def _mood(customer_texts: list[str]) -> dict[str, Any]:
    urgent = sorted({match.lower() for text in customer_texts for match in URGENT_TERMS.findall(text)})
    frustrated = sorted({match.lower() for text in customer_texts for match in FRUSTRATION.findall(text)})
    trend = [round(sentiment_score(text), 2) for text in customer_texts[-5:]]
    recent = trend[-2:]
    if urgent:
        label = "urgent"
    elif frustrated or (recent and sum(recent) / len(recent) <= -0.4):
        label = "frustrated"
    else:
        label = "calm"
    return {
        "label": label,
        "signals": urgent + frustrated,
        # Oldest to newest, -1 (very negative) to +1 (very positive).
        "sentiment_trend": trend,
        "sentiment_latest": sentiment_label(trend[-1]) if trend else "neutral",
    }


_FILLER = re.compile(
    r"\b(i|i'm|im|me|my|we|want|wanna|need|would|like|to|a|an|the|this|that|it|is|so|just|"
    r"please|pls|can|could|get|let|now|right|with|someone|person|people|already|again|"
    r"really|very|totally|completely|and|or|but|of)\b",
    re.IGNORECASE,
)


def _is_substantive(text: str) -> bool:
    """True when a message says what the problem is, beyond 'this is awful, get me a human'."""
    stripped = FRUSTRATION.sub(" ", HUMAN_REQUEST.sub(" ", text))
    stripped = _FILLER.sub(" ", stripped)
    return len(re.findall(r"[A-Za-z0-9]{2,}", stripped)) >= 3


def _topic(customer_texts: list[str]) -> str:
    """The latest message that describes the problem; falls back to the latest message."""
    for text in reversed(customer_texts):
        if _is_substantive(text):
            return text
    return customer_texts[-1] if customer_texts else ""


def build_handoff_summary(
    *,
    customer: Customer,
    history: list[Message],
    question: str,
    reason: str,
    priority: str,
) -> dict[str, Any]:
    """Build the structured summary stored on the escalation ticket."""
    customer_texts = [m.content for m in history if m.role == "customer"] + [question]
    topic = _topic(customer_texts)
    attempts = _attempts(history)
    mood = _mood(customer_texts)
    reason_label = REASON_LABELS.get(reason, reason.replace("_", " ").capitalize())

    next_step = NEXT_STEPS.get(reason, "Read the conversation below and pick up where the assistant left off.")
    if mood["label"] == "urgent":
        next_step += " Treat as urgent: security or payment language was used."

    first_name = _first_name(customer.name)
    opening = (
        f"Hi {first_name}, I'm picking this up from our assistant. I've read the "
        "whole conversation, so there's no need to repeat anything."
    )
    if mood["label"] == "frustrated":
        opening += " I'm sorry this has been a hassle."
    if reason == "sensitive_request_without_documentation":
        opening += " I can make that account change for you."

    return {
        "version": SUMMARY_VERSION,
        "headline": f"{reason_label}: “{_clip(topic, 90)}”",
        "reason": reason,
        "reason_label": reason_label,
        "priority": priority,
        "customer": {
            "name": customer.name,
            "email": customer.email,
            "status": customer.status,
            "last_active_at": _iso(customer.last_active_at),
        },
        "topic": _clip(topic, 300),
        "latest_message": _clip(question, 300),
        "attempts": attempts,
        "unresolved_count": sum(1 for a in attempts if a["outcome"] in UNRESOLVED_OUTCOMES),
        "mood": mood,
        "next_step": next_step,
        "suggested_opening": opening,
        "message_count": len(history) + 1,
    }


def format_summary_text(summary: dict[str, Any]) -> str:
    """Plain-text rendering kept in `conversation_summary` for older clients."""
    customer = summary["customer"]
    mood = summary["mood"]
    lines = [
        summary["headline"],
        f"Customer: {customer['name']} ({customer['status']}) · {customer['email']}",
        f"Why it escalated: {summary['reason_label']} · priority {summary['priority']}",
        f"Mood: {mood['label']}" + (f" ({', '.join(mood['signals'])})" if mood["signals"] else ""),
        "Sentiment trend: " + " → ".join(f"{v:+.2f}" for v in mood.get("sentiment_trend", [])),
    ]
    if summary["attempts"]:
        lines.append("What the assistant tried:")
        for index, attempt in enumerate(summary["attempts"], start=1):
            lines.append(f"  {index}. “{attempt['question']}” → {attempt['outcome_label']}")
    else:
        lines.append("What the assistant tried: nothing yet, escalated on the first message.")
    lines.append(f"Latest message: “{summary['latest_message']}”")
    lines.append(f"Next step: {summary['next_step']}")
    return "\n".join(lines)


# ── Live handoff state ─────────────────────────────────────────────────────


def latest_escalation_ticket(db: Session, conversation_id: int) -> SupportTicket | None:
    """Most recent AI escalation for a conversation, open or resolved."""
    return db.scalars(
        select(SupportTicket)
        .where(
            SupportTicket.conversation_id == conversation_id,
            SupportTicket.escalation_reason.is_not(None),
        )
        .order_by(SupportTicket.created_at.desc(), SupportTicket.id.desc())
        .limit(1)
    ).first()


def _latest_agent_message(db: Session, conversation_id: int, ticket_id: int) -> Message | None:
    """Latest agent reply written while this ticket was open (linked via metadata)."""
    replies = db.scalars(
        select(Message)
        .where(Message.conversation_id == conversation_id, Message.role == "agent")
        .order_by(Message.id.desc())
        .limit(200)
    )
    for message in replies:
        if isinstance(message.metadata_json, dict) and message.metadata_json.get("ticket_id") == ticket_id:
            return message
    return None


def handoff_state(db: Session, ticket: SupportTicket | None) -> dict[str, Any] | None:
    """What the customer's chat needs to know about the human side."""
    if ticket is None or ticket.conversation_id is None:
        return None
    agent_message = _latest_agent_message(db, ticket.conversation_id, ticket.id)
    return {
        "ticket_id": ticket.id,
        "status": ticket.status,
        "active": ticket.status in {"open", "in_progress", "waiting"},
        "agent_joined": agent_message is not None,
        "agent_name": agent_message.author_name if agent_message is not None else None,
    }


def _add_system_message(db: Session, conversation_id: int, content: str, event: str) -> Message:
    message = Message(
        conversation_id=conversation_id,
        role="system",
        content=content,
        metadata_json={"event": event},
    )
    db.add(message)
    return message


def post_agent_message(
    db: Session,
    *,
    conversation_id: int,
    content: str,
    author_name: str | None,
) -> Message:
    """Persist an agent reply; the first reply on a handoff announces the agent and claims the ticket."""
    name = (author_name or "").strip() or None
    ticket = latest_escalation_ticket(db, conversation_id)
    if ticket is not None and ticket.status not in {"open", "in_progress", "waiting"}:
        ticket = None
    if ticket is not None:
        if _latest_agent_message(db, conversation_id, ticket.id) is None:
            who = f"{name} from the Flowbase team" if name else DEFAULT_AGENT_NAME
            _add_system_message(
                db,
                conversation_id,
                f"{who} joined the chat. They've read everything above.",
                "agent_joined",
            )
            db.flush()
        if ticket.status == "open":
            ticket.status = "in_progress"
    message = Message(
        conversation_id=conversation_id,
        role="agent",
        content=content,
        metadata_json={"author_name": name, "ticket_id": ticket.id if ticket is not None else None},
    )
    db.add(message)
    db.execute(
        update(Conversation).where(Conversation.id == conversation_id).values(updated_at=func.now())
    )
    db.commit()
    db.refresh(message)
    return message


def announce_resolution(db: Session, ticket: SupportTicket) -> None:
    """Tell the customer the human side is done and the assistant is back (no commit)."""
    if ticket.conversation_id is None or ticket.escalation_reason is None:
        return
    agent = _latest_agent_message(db, ticket.conversation_id, ticket.id)
    who = agent.author_name if agent is not None and agent.author_name else "The Flowbase team"
    _add_system_message(
        db,
        ticket.conversation_id,
        f"{who} marked this as resolved. Careloop's assistant is back for anything "
        "else, and you can ask for a person again any time.",
        "handoff_resolved",
    )
    db.execute(
        update(Conversation).where(Conversation.id == ticket.conversation_id).values(updated_at=func.now())
    )
