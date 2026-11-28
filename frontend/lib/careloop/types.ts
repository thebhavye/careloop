/**
 * Careloop Admin demo types.
 *
 * The core records mirror the backend response schemas:
 * - `Customer`             -> app/schemas/customer.py
 * - `Conversation`         -> app/schemas/conversation.py
 * - `ConversationMessage`  -> app/models/message.py
 * - `SupportTicket`        -> app/schemas/support_ticket.py
 * - `EmailEvent`           -> app/models/email_event.py
 *
 * Presentation-only extras (ticket subject/description, email flow steps) live
 * in separate demo maps so the core records stay API-compatible.
 */

export type CustomerStatus = "active" | "trialing" | "inactive" | "churned";

export interface Customer {
  id: number;
  name: string;
  email: string;
  status: CustomerStatus;
  created_at: string;
  last_active_at: string | null;
}

export type ConversationStatus = "open" | "waiting" | "resolved";

export interface Conversation {
  id: number;
  customer_id: number;
  status: ConversationStatus;
  created_at: string;
  updated_at: string;
}

export type MessageRole = "customer" | "assistant" | "agent" | "system";

export interface ConversationMessage {
  id: number;
  conversation_id: number;
  role: MessageRole;
  content: string;
  created_at: string;
  author_name?: string | null;
}

export type TicketStatus = "open" | "in_progress" | "waiting" | "resolved";

export type TicketPriority = "low" | "normal" | "high" | "urgent";

export interface SupportTicket {
  id: number;
  customer_id: number;
  conversation_id: number | null;
  status: TicketStatus;
  priority: TicketPriority;
  created_at: string;
  escalation_reason?: string | null;
  conversation_summary?: string | null;
  handoff_summary?: HandoffSummary | null;
}

/** Structured brief built by app/services/support/handoff.py at escalation time. */
export interface HandoffSummary {
  version: number;
  headline: string;
  reason: string;
  reason_label: string;
  priority: string;
  customer: {
    name: string;
    email: string;
    status: string;
    last_active_at: string | null;
  };
  topic: string;
  latest_message: string;
  attempts: Array<{
    question: string;
    outcome: string;
    outcome_label: string;
    sources: string[];
  }>;
  unresolved_count: number;
  mood: {
    label: "calm" | "frustrated" | "urgent";
    signals: string[];
    /** Oldest to newest customer messages, -1 (very negative) to +1. */
    sentiment_trend?: number[];
    sentiment_latest?: "negative" | "neutral" | "positive";
  };
  next_step: string;
  suggested_opening: string;
  message_count: number;
}

export interface ConversationDetail {
  id: number;
  customer_id: number;
  status: ConversationStatus;
  created_at: string;
  updated_at: string;
  customer: Customer;
  messages: ConversationMessage[];
}

export interface EmailEvent {
  id: number;
  customer_id: number;
  event_type: string;
  status: string;
  created_at: string;
}

export interface TicketDetail {
  ticket_id: number;
  subject: string;
  description: string;
  assignee: string;
  updated_at: string;
  tags: string[];
  timeline: Array<{
    label: string;
    detail: string;
    at: string;
  }>;
}

export type EmailFlowStatus = "live" | "paused" | "draft";

export interface EmailStep {
  id: string;
  label: string;
  delay: string;
  subject: string;
  preheader: string;
  body: string[];
  cta?: string;
}

export interface EmailFlow {
  id: string;
  name: string;
  purpose: string;
  trigger: string;
  audience: string;
  status: EmailFlowStatus;
  lastEdited: string;
  steps: EmailStep[];
}

export type ActivityKind = "conversation" | "ticket" | "email";

export interface CustomerActivity {
  id: string;
  kind: ActivityKind;
  title: string;
  detail: string;
  at: string;
}
