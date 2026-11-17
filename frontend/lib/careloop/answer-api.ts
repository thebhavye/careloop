export interface AnswerSource {
  document: string;
  section: string | null;
}

export interface AnswerRequest {
  question: string;
  customer_id: number;
  conversation_id: number | null;
}

export interface AnswerResponse {
  answer: string;
  conversation_id: number;
  sources: AnswerSource[];
  escalate: boolean;
  escalation_reason: string | null;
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
    typeof body.answer !== "string" ||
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
