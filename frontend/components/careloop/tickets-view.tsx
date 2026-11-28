"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { ApiDataState } from "@/components/careloop/api-state";
import {
  ArrowUpRightIcon,
  ChevronRightIcon,
  InboxIcon,
  SendIcon,
  TicketsIcon,
} from "@/components/careloop/icons";
import { Drawer } from "@/components/careloop/drawer";
import {
  CareBadge,
  CareButton,
  CareButtonLink,
  CareCard,
  ConversationStatusBadge,
  CustomerAvatar,
  EmptyState,
  FilterSelect,
  MetaItem,
  PageHeader,
  SearchField,
  SectionHeading,
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/components/careloop/ui";
import { useAdminData } from "@/lib/careloop/use-admin-data";
import { formatDateTime } from "@/lib/careloop/format";
import {
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
} from "@/lib/careloop/demo-data";
import type {
  ConversationDetail,
  ConversationMessage,
  HandoffSummary,
  SupportTicket,
  TicketPriority,
  TicketStatus,
} from "@/lib/careloop/types";
import { careloopApi } from "@/lib/careloop/api";

type PriorityFilter = "all" | TicketPriority;
type StatusFilter = "all" | TicketStatus;

const priorityOptions: Array<{ value: PriorityFilter; label: string }> = [
  { value: "all", label: "All priorities" },
  ...(["urgent", "high", "normal", "low"] as TicketPriority[]).map((value) => ({
    value,
    label: `${TICKET_PRIORITY_LABELS[value]} priority`,
  })),
];
const statusOptions: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All statuses" },
  ...(["open", "in_progress", "waiting", "resolved"] as TicketStatus[]).map(
    (value) => ({ value, label: TICKET_STATUS_LABELS[value] }),
  ),
];

const ESCALATION_LABELS: Record<string, string> = {
  explicit_human_request: "Customer asked for a human",
  customer_frustration: "Customer frustration detected",
  negative_sentiment: "Sustained negative sentiment",
  sensitive_request_without_documentation: "Account action required",
  repeated_unresolved_attempt: "Repeated unanswered attempts",
  repeated_provider_failure: "Repeated AI failures",
};

/** Name shown to the customer when this agent replies. */
const AGENT_NAME = process.env.NEXT_PUBLIC_SUPPORT_AGENT_NAME?.trim() || "Sam";
const TRANSCRIPT_POLL_MS = 4000;

const MOOD_TONES = { calm: "green", frustrated: "amber", urgent: "red" } as const;

function HandoffBrief({
  summary,
  onUseOpening,
}: {
  summary: HandoffSummary;
  onUseOpening: (text: string) => void;
}) {
  return (
    <CareCard className="p-4">
      <SectionHeading
        title="Handoff brief"
        description="Built from the conversation when it escalated. Read this, then reply without asking the customer to repeat anything."
      />
      <p className="mt-3 text-sm font-semibold leading-snug text-care-ink">{summary.headline}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <CareBadge tone={MOOD_TONES[summary.mood.label] ?? "neutral"} dot>
          Mood: {summary.mood.label}
          {summary.mood.signals.length > 0 ? ` · ${summary.mood.signals.join(", ")}` : ""}
        </CareBadge>
        <CareBadge tone="neutral">
          {summary.customer.name} · {summary.customer.status}
        </CareBadge>
        {summary.mood.sentiment_trend && summary.mood.sentiment_trend.length > 0 && (
          <CareBadge tone="neutral">
            Sentiment {summary.mood.sentiment_trend.map((v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1))).join(" → ")}
          </CareBadge>
        )}
        {summary.unresolved_count > 0 && (
          <CareBadge tone="amber">{summary.unresolved_count} unanswered by AI</CareBadge>
        )}
      </div>

      <dl className="mt-4 space-y-3 border-t border-care-line pt-3 text-[0.8125rem]">
        <div>
          <dt className="text-[0.6875rem] font-medium uppercase tracking-wide text-care-muted">What they need</dt>
          <dd className="mt-1 leading-relaxed text-care-soft">“{summary.topic}”</dd>
        </div>
        <div>
          <dt className="text-[0.6875rem] font-medium uppercase tracking-wide text-care-muted">What the AI already tried</dt>
          <dd className="mt-1">
            {summary.attempts.length === 0 ? (
              <span className="text-care-soft">Nothing. It escalated on the first message.</span>
            ) : (
              <ol className="space-y-1.5">
                {summary.attempts.map((attempt, index) => (
                  <li key={index} className="leading-relaxed text-care-soft">
                    <span className="text-care-muted">{index + 1}.</span> “{attempt.question}”{" "}
                    <span
                      className={
                        attempt.outcome === "success" ? "text-care-green" : "text-care-amber"
                      }
                    >
                      → {attempt.outcome_label}
                    </span>
                    {attempt.sources.length > 0 && (
                      <span className="text-care-muted"> ({attempt.sources.join(", ")})</span>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </dd>
        </div>
        {summary.latest_message !== summary.topic && (
          <div>
            <dt className="text-[0.6875rem] font-medium uppercase tracking-wide text-care-muted">Latest message</dt>
            <dd className="mt-1 leading-relaxed text-care-soft">“{summary.latest_message}”</dd>
          </div>
        )}
        <div className="rounded-lg bg-care-brand-soft px-3 py-2.5">
          <dt className="text-[0.6875rem] font-medium uppercase tracking-wide text-care-brand">Suggested next step</dt>
          <dd className="mt-1 leading-relaxed text-care-ink">{summary.next_step}</dd>
        </div>
      </dl>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-care-line px-3 py-2.5">
        <p className="min-w-0 flex-1 text-[0.75rem] italic leading-relaxed text-care-soft">
          “{summary.suggested_opening}”
        </p>
        <CareButton size="sm" variant="secondary" onClick={() => onUseOpening(summary.suggested_opening)}>
          Use as opening
        </CareButton>
      </div>
    </CareCard>
  );
}

function roleBadge(role: string, authorName?: string | null) {
  if (role === "customer") return "Customer";
  if (role === "assistant") return "AI";
  if (role === "agent") return authorName ? `Agent · ${authorName}` : "Agent";
  return role;
}

function roleBubbleClass(role: string) {
  if (role === "customer") return "bg-care-surface-soft text-care-ink";
  if (role === "agent") return "bg-care-brand-soft text-care-brand";
  return "bg-transparent text-care-muted border border-care-line";
}

// ── Ticket detail drawer ───────────────────────────────────────────────────

interface TicketDrawerContentProps {
  ticket: SupportTicket;
  customerName: (id: number) => string;
  onStatusChange: (id: number, next: TicketStatus) => Promise<void>;
}

function TicketDrawerContent({
  ticket,
  customerName,
  onStatusChange,
}: TicketDrawerContentProps) {
  const [convDetail, setConvDetail] = useState<ConversationDetail | null>(null);
  const [convLoading, setConvLoading] = useState(false);
  const [convError, setConvError] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [statusChanging, setStatusChanging] = useState(false);
  const transcriptBoxRef = useRef<HTMLDivElement>(null);
  const ticketOpen = ticket.status !== "resolved";

  useEffect(() => {
    if (!ticket.conversation_id) return;
    const conversationId = ticket.conversation_id;
    let cancelled = false;
    let timer: number | undefined;
    const load = async (first: boolean) => {
      if (first) {
        setConvLoading(true);
        setConvError(null);
      }
      try {
        const detail = await careloopApi.getConversationDetail(conversationId);
        if (!cancelled) setConvDetail(detail);
      } catch (err: unknown) {
        if (!cancelled && first)
          setConvError(err instanceof Error ? err.message : "Failed to load conversation");
      } finally {
        if (!cancelled && first) setConvLoading(false);
      }
      // Keep the transcript live while the customer may still be typing.
      if (!cancelled && ticketOpen) timer = window.setTimeout(() => void load(false), TRANSCRIPT_POLL_MS);
    };
    void load(true);
    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [ticket.conversation_id, ticketOpen]);

  // Scroll only the transcript box: scrollIntoView would also scroll the drawer
  // and push the handoff brief out of view.
  useEffect(() => {
    const box = transcriptBoxRef.current;
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [convDetail?.messages.length]);

  const handleSend = useCallback(async () => {
    const text = replyText.trim();
    if (!text || !ticket.conversation_id) return;
    setSending(true);
    setSendError(null);
    try {
      const msg = await careloopApi.addMessage(ticket.conversation_id, "agent", text, undefined, AGENT_NAME);
      setReplyText("");
      // The first reply also posts a "joined" notice and claims the ticket server-side.
      const detail = await careloopApi
        .getConversationDetail(ticket.conversation_id)
        .catch(() => null);
      setConvDetail((prev) =>
        detail ?? (prev ? { ...prev, messages: [...prev.messages, msg as ConversationMessage] } : prev),
      );
      if (ticket.status === "open") await onStatusChange(ticket.id, "in_progress");
    } catch (err: unknown) {
      setSendError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSending(false);
    }
  }, [replyText, ticket.conversation_id, ticket.id, ticket.status, onStatusChange]);

  const handleStatusChange = useCallback(
    async (next: TicketStatus) => {
      setStatusChanging(true);
      await onStatusChange(ticket.id, next);
      setStatusChanging(false);
    },
    [ticket.id, onStatusChange],
  );

  return (
    <div className="space-y-4 p-4 sm:p-5">
      {/* ── Meta card ─────────────────────────────────────────────── */}
      <CareCard className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <TicketStatusBadge status={ticket.status} />
          <TicketPriorityBadge priority={ticket.priority} />
          <CareBadge tone="brand" dot>Live API</CareBadge>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-care-line pt-3">
          <MetaItem label="Ticket ID" value={`#${ticket.id}`} />
          <MetaItem
            label="Customer"
            value={
              <span className="flex items-center gap-2">
                <CustomerAvatar
                  id={ticket.customer_id}
                  name={customerName(ticket.customer_id)}
                  size="xs"
                />
                {customerName(ticket.customer_id)}
              </span>
            }
          />
          <MetaItem label="Created" value={formatDateTime(ticket.created_at)} />
          <MetaItem
            label="Conversation"
            value={
              ticket.conversation_id === null
                ? "Not linked"
                : `#${ticket.conversation_id}`
            }
          />
          {ticket.escalation_reason && (
            <MetaItem
              label="Escalation reason"
              value={
                ESCALATION_LABELS[ticket.escalation_reason] ??
                ticket.escalation_reason
              }
            />
          )}
        </dl>

        {/* Quick status change */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-care-line pt-3">
          <span className="text-[0.6875rem] text-care-muted">Change status:</span>
          {(["open", "in_progress", "waiting", "resolved"] as TicketStatus[]).map(
            (s) => (
              <CareButton
                key={s}
                size="sm"
                variant={ticket.status === s ? "primary" : "secondary"}
                disabled={statusChanging || ticket.status === s}
                onClick={() => handleStatusChange(s)}
              >
                {TICKET_STATUS_LABELS[s]}
              </CareButton>
            ),
          )}
        </div>
      </CareCard>

      {/* ── Handoff brief ────────────────────────────────────────── */}
      {ticket.handoff_summary ? (
        <HandoffBrief summary={ticket.handoff_summary} onUseOpening={setReplyText} />
      ) : ticket.conversation_summary && (
        <CareCard className="p-4">
          <SectionHeading
            title="AI summary"
            description="Auto-generated by the support workflow when this ticket was raised."
          />
          <p className="mt-3 whitespace-pre-wrap text-[0.8125rem] leading-relaxed text-care-soft">
            {ticket.conversation_summary}
          </p>
        </CareCard>
      )}

      {/* ── Conversation transcript ──────────────────────────────── */}
      <CareCard className="overflow-hidden">
        <SectionHeading
          title="Conversation transcript"
          description={
            ticket.conversation_id
              ? `Conversation #${ticket.conversation_id} — full message history`
              : "No conversation linked to this ticket"
          }
        />
        {!ticket.conversation_id ? (
          <EmptyState
            icon={<InboxIcon className="h-4 w-4" />}
            title="No linked conversation"
            description="This ticket was not raised from a chat session."
            className="py-8"
          />
        ) : convLoading ? (
          <div className="px-4 py-6 text-center text-xs text-care-muted">
            Loading transcript…
          </div>
        ) : convError ? (
          <div className="px-4 py-4 text-xs text-red-500">{convError}</div>
        ) : !convDetail || convDetail.messages.length === 0 ? (
          <EmptyState
            icon={<InboxIcon className="h-4 w-4" />}
            title="No messages yet"
            description="The conversation exists but has no messages."
            className="py-8"
          />
        ) : (
          <div ref={transcriptBoxRef} className="max-h-72 overflow-y-auto px-4 py-3 space-y-3">
            {convDetail.messages.map((msg) => msg.role === "system" ? (
              <p key={msg.id} className="text-center text-[0.6875rem] text-care-muted">
                {msg.content}
              </p>
            ) : (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.role === "customer" ? "flex-row" : "flex-row-reverse"}`}
              >
                <div
                  className={`h-6 w-6 shrink-0 rounded-full flex items-center justify-center text-[0.5625rem] font-semibold mt-0.5 ${
                    msg.role === "customer"
                      ? "bg-care-brand-soft text-care-brand"
                      : msg.role === "agent"
                        ? "bg-care-green-soft text-care-green"
                        : "bg-care-surface-soft text-care-muted"
                  }`}
                >
                  {msg.role === "customer"
                    ? "C"
                    : msg.role === "agent"
                      ? "A"
                      : "AI"}
                </div>
                <div
                  className={`max-w-[80%] rounded-xl px-3 py-2 text-[0.8125rem] leading-relaxed ${roleBubbleClass(msg.role)}`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  <p className="mt-1 text-[0.6rem] opacity-60">
                    {roleBadge(msg.role, msg.author_name)} · {formatDateTime(msg.created_at)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Agent reply box */}
        {ticket.conversation_id && !convLoading && !convError && (
          <div className="border-t border-care-line p-3">
            {sendError && (
              <p className="mb-2 text-xs text-red-500">{sendError}</p>
            )}
            <div className="flex items-end gap-2">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
                placeholder={`Reply as ${AGENT_NAME}… (Enter to send, Shift+Enter for newline)`}
                rows={2}
                className="flex-1 resize-none rounded-lg border border-care-line bg-care-surface px-3 py-2 text-[0.8125rem] text-care-ink placeholder:text-care-muted focus:outline-none focus:ring-2 focus:ring-care-brand/30"
              />
              <CareButton
                variant="primary"
                size="sm"
                disabled={!replyText.trim() || sending}
                onClick={() => void handleSend()}
                aria-label="Send agent reply"
              >
                <SendIcon className="h-3.5 w-3.5" />
              </CareButton>
            </div>
            <p className="mt-1.5 text-[0.625rem] text-care-muted">
              The customer sees this as {AGENT_NAME} from the Flowbase team. Sends as role{" "}
              <code>agent</code> via{" "}
              <code>POST /api/v1/conversations/{ticket.conversation_id}/messages</code>
            </p>
          </div>
        )}
      </CareCard>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

export function TicketsView() {
  const { data, error, loading, retry } = useAdminData();
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState<PriorityFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  // Mirror live ticket list so status changes reflect immediately in the drawer
  const [ticketsOverride, setTicketsOverride] = useState<
    Map<number, SupportTicket>
  >(new Map());

  if (loading || error || !data) return <ApiDataState loading={loading} error={error} retry={retry} />;

  const { customers, conversations } = data;
  // Merge API list with any in-session overrides (status changes)
  const tickets = data.tickets.map((t) => ticketsOverride.get(t.id) ?? t);

  const customerById = new Map(customers.map((item) => [item.id, item]));
  const conversationById = new Map(conversations.map((item) => [item.id, item]));
  const queryValue = query.trim().toLowerCase();
  const filtered = [...tickets]
    .filter((ticket) => {
      const customer = customerById.get(ticket.customer_id);
      return (
        (priority === "all" || ticket.priority === priority) &&
        (status === "all" || ticket.status === status) &&
        (!queryValue ||
          String(ticket.id).includes(queryValue) ||
          String(ticket.customer_id).includes(queryValue) ||
          (ticket.conversation_id !== null &&
            String(ticket.conversation_id).includes(queryValue)) ||
          (customer?.name.toLowerCase().includes(queryValue) ?? false) ||
          (customer?.email.toLowerCase().includes(queryValue) ?? false))
      );
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  const selectedRaw = tickets.find((item) => item.id === selectedId) ?? null;
  const unresolved = tickets.filter((item) => item.status !== "resolved").length;
  const highPriority = tickets.filter(
    (item) => item.priority === "high" || item.priority === "urgent",
  ).length;
  const waiting = tickets.filter((item) => item.status === "waiting").length;
  const resolved = tickets.filter((item) => item.status === "resolved").length;

  const clearFilters = () => { setQuery(""); setPriority("all"); setStatus("all"); };
  const customerName = (id: number) => customerById.get(id)?.name ?? `Customer #${id}`;

  const handleStatusChange = async (ticketId: number, next: TicketStatus) => {
    const updated = await careloopApi.patchTicket(ticketId, { status: next });
    setTicketsOverride((prev) => new Map(prev).set(ticketId, updated));
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Support operations"
        title="Support tickets"
        description="Human handoff queue. Each escalated ticket includes the AI summary and full transcript so the agent never has to ask the customer to repeat themselves."
        meta={
          <>
            <CareBadge tone="brand" dot>
              Live API · {unresolved} unresolved
            </CareBadge>
            <CareBadge tone="green" dot>
              PATCH /tickets/:id live
            </CareBadge>
          </>
        }
        actions={
          <CareButtonLink href="/admin/conversations" variant="secondary" size="md">
            Open conversations
          </CareButtonLink>
        }
      />

      {/* Queue summary */}
      <CareCard className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-care-line px-4 py-2.5 sm:px-5">
          <p className="text-xs font-medium text-care-ink">Queue summary</p>
          <CareBadge tone="brand" dot>API</CareBadge>
        </div>
        <div className="grid grid-cols-2 divide-y divide-care-line sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="p-3.5 sm:p-4">
            <p className="text-lg font-semibold tabular-nums text-care-ink">{unresolved}</p>
            <p className="text-[0.6875rem] text-care-muted">Unresolved</p>
          </div>
          <div className="p-3.5 sm:p-4">
            <p className="text-lg font-semibold tabular-nums text-care-amber">{highPriority}</p>
            <p className="text-[0.6875rem] text-care-muted">High or urgent</p>
          </div>
          <div className="p-3.5 sm:p-4">
            <p className="text-lg font-semibold tabular-nums text-care-ink">{waiting}</p>
            <p className="text-[0.6875rem] text-care-muted">Waiting</p>
          </div>
          <div className="p-3.5 sm:p-4">
            <p className="text-lg font-semibold tabular-nums text-care-green">{resolved}</p>
            <p className="text-[0.6875rem] text-care-muted">Resolved</p>
          </div>
        </div>
      </CareCard>

      {/* Ticket table */}
      <CareCard className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-care-line p-3 sm:flex-row sm:items-center">
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search ticket, customer, or ID"
            label="Search tickets"
            className="w-full sm:max-w-xs"
          />
          <div className="grid grid-cols-2 gap-2 sm:ml-auto sm:flex sm:w-auto">
            <FilterSelect
              id="ticket-priority-filter"
              label="Filter by priority"
              value={priority}
              onChange={setPriority}
              options={priorityOptions}
            />
            <FilterSelect
              id="ticket-status-filter"
              label="Filter by status"
              value={status}
              onChange={setStatus}
              options={statusOptions}
            />
          </div>
          {(query || priority !== "all" || status !== "all") && (
            <CareButton variant="ghost" onClick={clearFilters}>Reset</CareButton>
          )}
        </div>

        {tickets.length === 0 ? (
          <EmptyState
            icon={<TicketsIcon className="h-4 w-4" />}
            title="No support tickets yet"
            description="Escalated tickets from the Careloop AI will appear here."
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<TicketsIcon className="h-4 w-4" />}
            title="No tickets match these filters"
            description="Try a different search term or reset the filters."
            action={<CareButton variant="secondary" onClick={clearFilters}>Clear filters</CareButton>}
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-care-line bg-care-surface-soft text-[0.625rem] uppercase tracking-[0.1em] text-care-muted">
                    <th className="px-4 py-2.5 font-medium sm:px-5">Ticket</th>
                    <th className="px-4 py-2.5 font-medium">Customer</th>
                    <th className="px-4 py-2.5 font-medium">Escalation reason</th>
                    <th className="px-4 py-2.5 font-medium">Priority</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium">Created</th>
                    <th className="px-4 py-2.5 sm:px-5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-care-line">
                  {filtered.map((ticket) => (
                    <tr key={ticket.id} className="hover:bg-care-surface-soft">
                      <td className="px-4 py-3 sm:px-5">
                        <button
                          type="button"
                          onClick={() => setSelectedId(ticket.id)}
                          className="text-left text-[0.8125rem] font-medium text-care-ink"
                        >
                          Ticket #{ticket.id}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-sm text-care-soft">
                        {customerName(ticket.customer_id)}
                      </td>
                      <td className="px-4 py-3 text-[0.75rem] text-care-soft">
                        {ticket.escalation_reason
                          ? (ESCALATION_LABELS[ticket.escalation_reason] ?? ticket.escalation_reason)
                          : <span className="text-care-muted">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <TicketPriorityBadge priority={ticket.priority} />
                      </td>
                      <td className="px-4 py-3">
                        <TicketStatusBadge status={ticket.status} />
                      </td>
                      <td
                        className="px-4 py-3 text-[0.8125rem] text-care-muted"
                        title={formatDateTime(ticket.created_at)}
                      >
                        {formatDateTime(ticket.created_at)}
                      </td>
                      <td className="px-4 py-3 text-right sm:px-5">
                        <button
                          type="button"
                          onClick={() => setSelectedId(ticket.id)}
                          aria-label={`Open ticket ${ticket.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-care-muted hover:bg-care-brand-soft hover:text-care-brand"
                        >
                          <ChevronRightIcon className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile list */}
            <ul className="divide-y divide-care-line md:hidden">
              {filtered.map((ticket) => (
                <li key={ticket.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(ticket.id)}
                    className="block w-full px-4 py-3 text-left"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[0.8125rem] font-medium text-care-ink">
                        Ticket #{ticket.id}
                      </p>
                      <TicketPriorityBadge priority={ticket.priority} />
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[0.6875rem] text-care-muted">
                      <span>{customerName(ticket.customer_id)}</span>
                      <TicketStatusBadge status={ticket.status} />
                      <span>{formatDateTime(ticket.created_at)}</span>
                    </div>
                    {ticket.escalation_reason && (
                      <p className="mt-1 text-[0.6875rem] text-care-soft">
                        {ESCALATION_LABELS[ticket.escalation_reason] ?? ticket.escalation_reason}
                      </p>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-care-line px-4 py-2.5 text-[0.6875rem] text-care-muted sm:px-5">
          <span>
            Showing {filtered.length} of {tickets.length} tickets
          </span>
          <Link
            href="/admin/conversations"
            className="inline-flex items-center gap-1 font-medium text-care-brand hover:underline"
          >
            Conversations
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </CareCard>

      {/* Handoff drawer */}
      <Drawer
        open={selectedRaw !== null}
        onClose={() => setSelectedId(null)}
        title={selectedRaw ? `Ticket #${selectedRaw.id}` : "Support ticket"}
        description={
          selectedRaw ? customerName(selectedRaw.customer_id) : undefined
        }
        headerAction={
          selectedRaw ? <TicketPriorityBadge priority={selectedRaw.priority} /> : null
        }
        footer={
          <p className="text-[0.6875rem] leading-relaxed text-care-muted">
            Transcript and summary loaded from the API. Status changes via{" "}
            <code>PATCH /api/v1/tickets/:id</code>. Agent replies via{" "}
            <code>POST /api/v1/conversations/:id/messages</code>.
          </p>
        }
      >
        {selectedRaw && (
          <TicketDrawerContent
            ticket={selectedRaw}
            customerName={customerName}
            onStatusChange={handleStatusChange}
          />
        )}
      </Drawer>
    </div>
  );
}
