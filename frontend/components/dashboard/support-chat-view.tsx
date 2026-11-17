"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

import { AnswerApiError, requestAnswer, type AnswerResponse } from "@/lib/careloop/answer-api";
import { cn } from "@/lib/utils";

type ChatMessage = {
  id: string;
  role: "customer" | "assistant";
  content: string;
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
};

const storageKey = (customerId: number) => `flowbase-support-chat-v1-${customerId}`;
const escalationReasonLabels: Record<string, string> = {
  explicit_human_request: "You asked to speak with a person.",
  repeated_unresolved_attempt:
    "The available Flowbase documentation did not resolve the question.",
  repeated_provider_failure:
    "The answer service was unavailable across repeated attempts.",
};
const welcomeMessage: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi there! I’m the Flowbase support assistant. Ask me anything about setting up projects, organizing tasks, or collaborating with your team.",
};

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
      };
    }
  } catch {
    // Storage can be unavailable in private or restricted browsing modes.
  }
  return { conversationId: null, messages: [welcomeMessage], pending: null };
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
  const customer = message.role === "customer";
  return (
    <div className={cn("flex", customer ? "justify-end" : "justify-start")}>
      {!customer && (
        <div className="mr-2 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-moss text-xs font-semibold text-white">
          F
        </div>
      )}
      <div
        className={cn(
          "max-w-[min(86%,42rem)] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-card sm:px-5",
          customer
            ? "rounded-br-md bg-ink text-paper"
            : "rounded-bl-md border border-line bg-paper-raised text-ink",
        )}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
        {!customer && message.escalated && (
          <div className="mt-4 rounded-xl border border-amber/20 bg-amber-soft/70 p-3 text-xs text-amber">
            <p className="font-semibold">Escalated to human support</p>
            <p className="mt-1">
              Careloop confirmed that a support ticket was opened for review.
              {message.escalationReason
                ? ` ${
                    escalationReasonLabels[message.escalationReason] ??
                    message.escalationReason.replaceAll("_", " ")
                  }`
                : ""}
            </p>
          </div>
        )}
        {!customer && message.sources && <CitationList sources={message.sources} />}
      </div>
    </div>
  );
}

export function SupportChatView() {
  const customerId = Number(process.env.NEXT_PUBLIC_FLOWBASE_DEMO_CUSTOMER_ID ?? "1");
  const [chat, setChat] = useState<SavedChat>({
    conversationId: null,
    messages: [welcomeMessage],
    pending: null,
  });
  const [draft, setDraft] = useState("");
  const [ready, setReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!Number.isSafeInteger(customerId) || customerId <= 0) {
      const timer = window.setTimeout(() => setReady(true), 0);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      setChat(readSavedChat(customerId));
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [customerId]);

  useEffect(() => {
    if (!ready || !Number.isSafeInteger(customerId) || customerId <= 0) return;
    try {
      window.localStorage.setItem(storageKey(customerId), JSON.stringify(chat));
    } catch {
      // The in-memory conversation remains usable when browser storage is blocked.
    }
  }, [chat, customerId, ready]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chat.messages, submitting]);

  const submitPending = useCallback(async (pending: PendingRequest, conversationId: number | null) => {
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
      const answer: ChatMessage = {
        id: `assistant-${pending.key}`,
        role: "assistant",
        content: response.answer,
        sources: response.sources,
        escalated: response.escalate,
        escalationReason: response.escalation_reason,
      };
      setChat((current) => ({
        conversationId: response.conversation_id,
        messages: current.messages.some((message) => message.id === answer.id)
          ? current.messages
          : [...current.messages, answer],
        pending: null,
      }));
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
  }, [customerId]);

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

  const validCustomer = Number.isSafeInteger(customerId) && customerId > 0;

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-13rem)] max-w-5xl flex-col overflow-hidden rounded-2xl border border-line bg-paper-raised shadow-card sm:min-h-[calc(100dvh-14rem)]">
      <header className="flex items-center gap-3 border-b border-line px-4 py-4 sm:px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-moss text-sm font-semibold text-white">F</div>
        <div className="min-w-0 flex-1">
          <h1 className="text-sm font-semibold text-ink">Flowbase Support</h1>
          <p className="mt-0.5 text-xs text-ink-muted">Answers grounded in Flowbase documentation</p>
        </div>
        <span className="rounded-full border border-moss/20 bg-moss-soft px-2.5 py-1 text-[0.625rem] font-medium text-moss">Careloop connected</span>
      </header>

      <div className="flex-1 space-y-5 overflow-y-auto px-3 py-5 sm:px-6 sm:py-7" aria-live="polite">
        {chat.messages.map((message) => <MessageBubble key={message.id} message={message} />)}
        {submitting && (
          <div className="flex items-center gap-2 text-xs text-ink-muted" role="status" aria-label="Careloop is preparing a response">
            <span className="mr-1 flex h-8 w-8 items-center justify-center rounded-full bg-moss text-xs font-semibold text-white">F</span>
            <span className="flex items-center gap-1 rounded-full border border-line bg-paper px-3 py-2">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-moss" />
              Careloop is thinking
              <span className="ml-0.5 h-1.5 w-1.5 animate-pulse rounded-full bg-moss [animation-delay:150ms]" />
            </span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-line bg-paper/70 p-3 sm:p-5">
        {error && (
          <div className="mb-3 flex flex-col gap-2 rounded-xl border border-amber/20 bg-amber-soft/60 px-3 py-2.5 text-xs text-amber sm:flex-row sm:items-center sm:justify-between" role="alert">
            <span>{error}</span>
            {chat.pending && <button type="button" onClick={handleRetry} disabled={submitting} className="w-fit font-semibold underline underline-offset-2 disabled:opacity-50">Retry</button>}
          </div>
        )}
        {!error && chat.pending && !submitting && (
          <div className="mb-3 flex flex-col gap-2 rounded-xl border border-amber/20 bg-amber-soft/60 px-3 py-2.5 text-xs text-amber sm:flex-row sm:items-center sm:justify-between" role="status">
            <span>A previous message is still waiting for a response. Retry to continue with the same request key.</span>
            <button type="button" onClick={handleRetry} className="w-fit font-semibold underline underline-offset-2">Retry message</button>
          </div>
        )}
        {!validCustomer && <p className="mb-2 text-xs text-amber">Set NEXT_PUBLIC_FLOWBASE_DEMO_CUSTOMER_ID to an existing customer ID before sending.</p>}
        <form onSubmit={handleSubmit} className="flex items-end gap-2 rounded-2xl border border-line-strong bg-paper-raised p-2 focus-within:border-moss/50 focus-within:ring-2 focus-within:ring-moss/10 sm:gap-3 sm:p-2.5">
          <label className="sr-only" htmlFor="support-message">Your question</label>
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
            placeholder="Ask about Flowbase…"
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
