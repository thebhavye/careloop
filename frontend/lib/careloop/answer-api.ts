export interface AnswerSource {
  document: string;
  section: string | null;
}

export interface AnswerRequest {
  question: string;
  customer_id: number;
  conversation_id: number | null;
}

export interface HandoffState {
  ticket_id: number;
  status: "open" | "in_progress" | "waiting" | "resolved";
  active: boolean;
  agent_joined: boolean;
  agent_name: string | null;
}

export interface HumanSideMessage {
  id: number;
  role: "agent" | "system";
  content: string;
  created_at: string;
  author_name: string | null;
}

export interface ConversationUpdates {
  conversation_id: number;
  messages: HumanSideMessage[];
  handoff: HandoffState | null;
}

export interface AnswerResponse {
  /** null while a person owns the conversation: the message was relayed to them. */
  answer: string | null;
  conversation_id: number;
  sources: AnswerSource[];
  escalate: boolean;
  escalation_reason: string | null;
  handoff: HandoffState | null;
}

function parseHandoff(value: unknown): HandoffState | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (typeof v.ticket_id !== "number" || typeof v.status !== "string") return null;
  return {
    ticket_id: v.ticket_id,
    status: v.status as HandoffState["status"],
    active: v.active === true,
    agent_joined: v.agent_joined === true,
    agent_name: typeof v.agent_name === "string" ? v.agent_name : null,
  };
}

export class AnswerApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "AnswerApiError";
  }
}

export async function requestAnswer(
  payload: AnswerRequest,
  idempotencyKey: string,
): Promise<AnswerResponse> {
  let response: Response;

  try {
    response = await fetch("/careloop-api/api/v1/answer", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new AnswerApiError(
      "Careloop could not be reached. Check the connection and try again.",
    );
  }

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const detail =
      body && typeof body === "object" && "detail" in body
        ? String(body.detail)
        : "Careloop could not answer right now. Please try again.";
    throw new AnswerApiError(detail, response.status);
  }

  if (
    !body ||
    typeof body !== "object" ||
    !("answer" in body) ||
    (typeof body.answer !== "string" && body.answer !== null) ||
    !("conversation_id" in body) ||
    typeof body.conversation_id !== "number" ||
    !("escalate" in body) ||
    typeof body.escalate !== "boolean"
  ) {
    throw new AnswerApiError("Careloop returned an unexpected response.");
  }

  const candidate = body as AnswerResponse;
  return {
    answer: candidate.answer,
    conversation_id: candidate.conversation_id,
    escalate: candidate.escalate,
    escalation_reason:
      typeof candidate.escalation_reason === "string"
        ? candidate.escalation_reason
        : null,
    handoff: parseHandoff(candidate.handoff),
    sources: Array.isArray(candidate.sources)
      ? candidate.sources.filter(
          (source): source is AnswerSource =>
            typeof source === "object" &&
            source !== null &&
            "document" in source &&
            typeof source.document === "string" &&
            (source.section === null || typeof source.section === "string"),
        )
      : [],
  };
}

/** Poll for agent/system messages after `afterId` and the current handoff state. */
export async function fetchConversationUpdates(
  conversationId: number,
  customerId: number,
  afterId: number,
  signal?: AbortSignal,
): Promise<ConversationUpdates> {
  const params = new URLSearchParams({
    customer_id: String(customerId),
    after_id: String(afterId),
  });
  const response = await fetch(
    `/careloop-api/api/v1/conversations/${conversationId}/updates?${params}`,
    { headers: { Accept: "application/json" }, cache: "no-store", signal },
  );
  if (!response.ok) {
    throw new AnswerApiError("Could not check for replies.", response.status);
  }
  const body = (await response.json()) as Record<string, unknown>;
  const messages = Array.isArray(body.messages) ? body.messages : [];
  return {
    conversation_id: Number(body.conversation_id),
    handoff: parseHandoff(body.handoff),
    messages: messages.filter(
      (m): m is HumanSideMessage =>
        !!m &&
        typeof m === "object" &&
        typeof (m as HumanSideMessage).id === "number" &&
        ((m as HumanSideMessage).role === "agent" || (m as HumanSideMessage).role === "system") &&
        typeof (m as HumanSideMessage).content === "string",
    ),
  };
}
