"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

import {
  AnswerApiError,
  fetchConversationUpdates,
  requestAnswer,
  type AnswerResponse,
  type HandoffState,
} from "@/lib/careloop/answer-api";
import { cn } from "@/lib/utils";

type ChatMessage = {
  id: string;
  role: "customer" | "assistant" | "agent" | "system";
  content: string;
  authorName?: string | null;
  /** Customer message delivered to a person instead of the assistant. */
  relayed?: boolean;
  sources?: AnswerResponse["sources"];
  escalated?: boolean;
  escalationReason?: string | null;
};

type PendingRequest = {
  question: string;
  key: string;
};

type SavedChat = {
  conversationId: number | null;
  messages: ChatMessage[];
  pending: PendingRequest | null;
  handoff: HandoffState | null;
  /** Highest agent/system message ID already shown, used as the polling cursor. */
  lastServerId: number;
};

const POLL_INTERVAL_MS = 4000;

const storageKey = (customerId: number) => `flowbase-support-chat-v1-${customerId}`;
const escalationReasonLabels: Record<string, string> = {
  explicit_human_request: "You asked for a person, so you'll get one.",
  customer_frustration: "This clearly needs a person, not more bot answers.",
  negative_sentiment: "This isn't going well, so a person will take over.",
  sensitive_request_without_documentation:
    "Account changes like this need a person on our side.",
  repeated_unresolved_attempt: "Our docs didn't have the answer, so a person will.",
  repeated_provider_failure:
    "I wasn't working properly, so a person will take it from here.",
};
const welcomeMessage: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi there! I’m the Flowbase support assistant. Ask me anything about setting up projects, organizing tasks, or collaborating with your team.",
};

function emptyChat(): SavedChat {
  return {
    conversationId: null,
    messages: [welcomeMessage],
    pending: null,
    handoff: null,
    lastServerId: 0,
  };
}

function initial(name: string | null | undefined) {
  return (name?.trim()[0] ?? "T").toUpperCase();
}

function newRequestKey() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function readSavedChat(customerId: number): SavedChat {
  try {
    const raw = window.localStorage.getItem(storageKey(customerId));
    if (raw) {
      const saved = JSON.parse(raw) as Partial<SavedChat>;
      return {
        conversationId:
          typeof saved.conversationId === "number" ? saved.conversationId : null,
        messages:
          Array.isArray(saved.messages) && saved.messages.length > 0
            ? saved.messages
            : [welcomeMessage],
        pending: saved.pending ?? null,
        handoff: saved.handoff ?? null,
        lastServerId: typeof saved.lastServerId === "number" ? saved.lastServerId : 0,
      };
    }
  } catch {
    // Storage can be unavailable in private or restricted browsing modes.
  }
  return emptyChat();
}

function CitationList({ sources }: { sources: AnswerResponse["sources"] }) {
  if (sources.length === 0) return null;
  return (
    <details className="mt-4 border-t border-line/70 pt-3 text-xs text-ink-muted">
      <summary className="w-fit cursor-pointer font-medium text-moss hover:text-ink">
        Sources ({sources.length})
      </summary>
      <ul className="mt-2 space-y-1.5">
        {sources.map((source, index) => (
          <li key={`${source.document}-${source.section ?? ""}-${index}`}>
            <span className="font-medium text-ink-soft">{source.document}</span>
            {source.section && <span> · {source.section}</span>}
          </li>
        ))}
      </ul>
    </details>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === "system") {
    return (
      <div className="flex justify-center px-4" role="note">
        <p className="max-w-md rounded-full border border-line bg-paper px-4 py-1.5 text-center text-xs leading-relaxed text-ink-muted">
          {message.content}
        </p>
      </div>
    );
  }

  const customer = message.role === "customer";
  const agent = message.role === "agent";
  return (
    <div className={cn("flex", customer ? "justify-end" : "justify-start")}>
      {!customer && (
        <div
          aria-hidden
          className={cn(
            "mr-2 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white",
            agent ? "bg-azure" : "bg-moss",
          )}
        >
          {agent ? initial(message.authorName) : "F"}
        </div>
      )}
      <div className="max-w-[min(86%,42rem)]">
        {agent && (
          <p className="mb-1 ml-1 text-[0.6875rem] font-medium text-azure">
            {message.authorName ?? "Flowbase teammate"} · Flowbase team
          </p>
        )}
        <div
          className={cn(
            "rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-card sm:px-5",
            customer && "rounded-br-md bg-ink text-paper",
            agent && "rounded-bl-md border border-azure/25 bg-azure-soft text-ink",
            message.role === "assistant" &&
              "rounded-bl-md border border-line bg-paper-raised text-ink",
          )}
        >
          <p className="whitespace-pre-wrap">{message.content}</p>
          {message.role === "assistant" && message.escalated && (
            <div className="mt-4 rounded-xl border border-amber/20 bg-amber-soft/70 p-3 text-xs text-amber">
              <p className="font-semibold">Passed to a person</p>
              <p className="mt-1">
                {message.escalationReason
                  ? (escalationReasonLabels[message.escalationReason] ??
                    message.escalationReason.replaceAll("_", " "))
                  : "A teammate has the whole conversation."}
              </p>
            </div>
          )}
          {message.role === "assistant" && message.sources && (
            <CitationList sources={message.sources} />
          )}
        </div>
        {customer && message.relayed && (
          <p className="mr-1 mt-1 text-right text-[0.625rem] text-ink-muted">
            Sent to the Flowbase team
          </p>
        )}
      </div>
    </div>
  );
}

function HandoffBanner({ handoff }: { handoff: HandoffState }) {
  if (handoff.agent_joined) {
    return (
      <div
        className="mb-3 flex items-center gap-2.5 rounded-xl border border-azure/20 bg-azure-soft/70 px-3 py-2.5 text-xs text-azure"
        role="status"
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-azure text-[0.625rem] font-semibold text-white">
          {initial(handoff.agent_name)}
        </span>
        <span>
          <span className="font-semibold">{handoff.agent_name ?? "A teammate"}</span> is here
          and has read everything. Messages now go straight to them.
        </span>
      </div>
    );
  }
  return (
    <div
      className="mb-3 flex items-start gap-2.5 rounded-xl border border-amber/20 bg-amber-soft/60 px-3 py-2.5 text-xs text-amber"
      role="status"
    >
      <span className="mt-1 h-2 w-2 shrink-0 animate-pulse rounded-full bg-amber" />
      <span>
        <span className="font-semibold">You’re next in line for a person.</span> They’ll get
        this whole conversation, so there’s no need to repeat anything. Anything you type now
        goes straight to them.
      </span>
    </div>
  );
}

export function SupportChatView() {
  const customerId = Number(process.env.NEXT_PUBLIC_FLOWBASE_DEMO_CUSTOMER_ID ?? "1");
  const [chat, setChat] = useState<SavedChat>(emptyChat);
  const [draft, setDraft] = useState("");
  const [ready, setReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inFlightRef = useRef(false);
  const lastServerIdRef = useRef(0);
  const validCustomer = Number.isSafeInteger(customerId) && customerId > 0;
  const handoffActive = chat.handoff?.active === true;
  const agentJoined = handoffActive && chat.handoff?.agent_joined === true;

  useEffect(() => {
    if (!validCustomer) {
      const timer = window.setTimeout(() => setReady(true), 0);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      const saved = readSavedChat(customerId);
      lastServerIdRef.current = saved.lastServerId;
      setChat(saved);
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [customerId, validCustomer]);

  useEffect(() => {
    if (!ready || !validCustomer) return;
    try {
      window.localStorage.setItem(storageKey(customerId), JSON.stringify(chat));
    } catch {
      // The in-memory conversation remains usable when browser storage is blocked.
    }
  }, [chat, customerId, ready, validCustomer]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chat.messages, submitting]);

  const pollUpdates = useCallback(
    async (conversationId: number, signal: AbortSignal) => {
      const updates = await fetchConversationUpdates(
        conversationId,
        customerId,
        lastServerIdRef.current,
        signal,
      );
      if (signal.aborted) return;
      const lastServerId = updates.messages.reduce(
        (max, message) => Math.max(max, message.id),
        lastServerIdRef.current,
      );
      lastServerIdRef.current = lastServerId;
      setChat((current) => {
        if (current.conversationId !== conversationId) return current;
        const known = new Set(current.messages.map((message) => message.id));
        const incoming: ChatMessage[] = updates.messages
          .filter((message) => !known.has(`server-${message.id}`))
          .map((message) => ({
            id: `server-${message.id}`,
            role: message.role,
            content: message.content,
            authorName: message.author_name,
          }));
        return {
          ...current,
          messages: incoming.length > 0 ? [...current.messages, ...incoming] : current.messages,
          handoff: updates.handoff,
          lastServerId,
        };
      });
    },
    [customerId],
  );

  // Catch up once after load (a reply may have arrived while the page was closed),
  // then keep polling for as long as a person owns the conversation.
  useEffect(() => {
    const conversationId = chat.conversationId;
    if (!ready || !validCustomer || conversationId === null) return;
    const controller = new AbortController();
    let timer: number | undefined;
    const tick = async () => {
      try {
        await pollUpdates(conversationId, controller.signal);
      } catch {
        // A missed poll is retried on the next tick; the chat stays usable.
      }
      if (!controller.signal.aborted && handoffActive) {
        timer = window.setTimeout(tick, POLL_INTERVAL_MS);
      }
    };
    void tick();
    return () => {
      controller.abort();
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [ready, validCustomer, chat.conversationId, handoffActive, pollUpdates]);

  const submitPending = useCallback(
    async (pending: PendingRequest, conversationId: number | null) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      setSubmitting(true);
      setError(null);
      try {
        const response = await requestAnswer(
          {
            question: pending.question,
            customer_id: customerId,
            conversation_id: conversationId,
          },
          pending.key,
        );
        const answerText = response.answer;
        setChat((current) => {
          let messages = current.messages;
          if (answerText === null) {
            // A person owns the conversation: the message was relayed, not answered.
            messages = messages.map((message) =>
              message.id === `customer-${pending.key}` ? { ...message, relayed: true } : message,
            );
          } else if (!messages.some((message) => message.id === `assistant-${pending.key}`)) {
            messages = [
              ...messages,
              {
                id: `assistant-${pending.key}`,
                role: "assistant",
                content: answerText,
                sources: response.sources,
                escalated: response.escalate,
                escalationReason: response.escalation_reason,
              },
            ];
          }
          return {
            ...current,
            conversationId: response.conversation_id,
            messages,
            pending: null,
            handoff: response.handoff ?? current.handoff,
          };
        });
        setDraft("");
      } catch (caught) {
        setError(
          caught instanceof AnswerApiError
            ? caught.message
            : "Something went wrong. Please try again.",
        );
        setChat((current) => ({ ...current, pending }));
      } finally {
        inFlightRef.current = false;
        setSubmitting(false);
      }
    },
    [customerId],
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || submitting) return;
    const pending = { question, key: newRequestKey() };
    setChat((current) => ({
      ...current,
      messages: [
        ...current.messages,
        { id: `customer-${pending.key}`, role: "customer", content: question },
      ],
      pending,
    }));
    void submitPending(pending, chat.conversationId);
  }

  function handleRetry() {
    if (chat.pending) void submitPending(chat.pending, chat.conversationId);
  }

  const agentName = chat.handoff?.agent_name ?? null;

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-13rem)] max-w-5xl flex-col overflow-hidden rounded-2xl border border-line bg-paper-raised shadow-card sm:min-h-[calc(100dvh-14rem)]">
      <header className="flex items-center gap-3 border-b border-line px-4 py-4 sm:px-6">
        <div
          aria-hidden
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white",
            agentJoined ? "bg-azure" : "bg-moss",
          )}
        >
          {agentJoined ? initial(agentName) : "F"}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-sm font-semibold text-ink">Flowbase Support</h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            {!handoffActive
              ? "Answers grounded in Flowbase documentation"
              : agentJoined
                ? `You’re chatting with ${agentName ?? "a teammate"} from the Flowbase team`
                : "Connecting you with a person"}
          </p>
        </div>
        <span
          className={cn(
            "rounded-full border px-2.5 py-1 text-[0.625rem] font-medium",
            handoffActive
              ? "border-azure/20 bg-azure-soft text-azure"
              : "border-moss/20 bg-moss-soft text-moss",
          )}
        >
          {handoffActive ? "Human support" : "Careloop connected"}
        </span>
      </header>

      <div
        className="flex-1 space-y-5 overflow-y-auto px-3 py-5 sm:px-6 sm:py-7"
        aria-live="polite"
      >
        {chat.messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {submitting &&
          (handoffActive ? (
            <p className="text-right text-[0.625rem] text-ink-muted" role="status">
              Sending…
            </p>
          ) : (
            <div
              className="flex items-center gap-2 text-xs text-ink-muted"
              role="status"
              aria-label="Careloop is preparing a response"
            >
              <span className="mr-1 flex h-8 w-8 items-center justify-center rounded-full bg-moss text-xs font-semibold text-white">
                F
              </span>
              <span className="flex items-center gap-1 rounded-full border border-line bg-paper px-3 py-2">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-moss" />
                Careloop is thinking
                <span className="ml-0.5 h-1.5 w-1.5 animate-pulse rounded-full bg-moss [animation-delay:150ms]" />
              </span>
            </div>
          ))}
        <div ref={endRef} />
      </div>

      <div className="border-t border-line bg-paper/70 p-3 sm:p-5">
        {handoffActive && chat.handoff && <HandoffBanner handoff={chat.handoff} />}
        {error && (
          <div
            className="mb-3 flex flex-col gap-2 rounded-xl border border-amber/20 bg-amber-soft/60 px-3 py-2.5 text-xs text-amber sm:flex-row sm:items-center sm:justify-between"
            role="alert"
          >
            <span>{error}</span>
            {chat.pending && (
              <button
                type="button"
                onClick={handleRetry}
                disabled={submitting}
                className="w-fit font-semibold underline underline-offset-2 disabled:opacity-50"
              >
                Retry
              </button>
            )}
          </div>
        )}
        {!error && chat.pending && !submitting && (
          <div
            className="mb-3 flex flex-col gap-2 rounded-xl border border-amber/20 bg-amber-soft/60 px-3 py-2.5 text-xs text-amber sm:flex-row sm:items-center sm:justify-between"
            role="status"
          >
            <span>
              A previous message is still waiting for a response. Retry to continue with the same
              request key.
            </span>
            <button
              type="button"
              onClick={handleRetry}
              className="w-fit font-semibold underline underline-offset-2"
            >
              Retry message
            </button>
          </div>
        )}
        {!validCustomer && (
          <p className="mb-2 text-xs text-amber">
            Set NEXT_PUBLIC_FLOWBASE_DEMO_CUSTOMER_ID to an existing customer ID before sending.
          </p>
        )}
        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-2 rounded-2xl border border-line-strong bg-paper-raised p-2 focus-within:border-moss/50 focus-within:ring-2 focus-within:ring-moss/10 sm:gap-3 sm:p-2.5"
        >
          <label className="sr-only" htmlFor="support-message">
            Your question
          </label>
          <textarea
            id="support-message"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder={
              handoffActive ? `Message ${agentName ?? "the Flowbase team"}…` : "Ask about Flowbase…"
            }
            rows={1}
            maxLength={4000}
            disabled={!ready || submitting || !validCustomer}
            className="max-h-36 min-h-10 min-w-0 flex-1 resize-y bg-transparent px-2 py-2.5 text-sm text-ink outline-none placeholder:text-ink-muted disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!ready || submitting || !validCustomer || draft.trim().length === 0}
            className="flex h-10 shrink-0 items-center justify-center rounded-xl bg-ink px-4 text-xs font-semibold text-paper transition-colors hover:bg-moss disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Send message"
          >
            Send
          </button>
        </form>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[0.625rem] text-ink-muted">
          <span>Enter to send · Shift + Enter for a new line</span>
          {chat.conversationId !== null && <span>Conversation #{chat.conversationId}</span>}
        </div>
      </div>
    </div>
  );
}
