/** Client for the lifecycle email endpoints in backend/app/api/v1/emails.py. */

const API_PREFIX = "/careloop-api/api/v1";

export interface EmailStepResponse {
  id: string;
  label: string;
  delay_days: number;
  delay_label: string;
  subject: string;
  preheader: string;
  body: string[];
  cta_label: string;
  cta_path: string;
}

export interface EmailFlowResponse {
  id: string;
  name: string;
  purpose: string;
  audience: string;
  trigger_kind: "event" | "schedule" | "manual";
  trigger: string;
  trigger_logic: string[];
  steps: EmailStepResponse[];
  sent_count: number;
}

export interface EmailEventResponse {
  id: number;
  customer_id: number;
  event_type: string;
  status: string;
  step_id: string | null;
  subject: string | null;
  trigger_reason: string | null;
  created_at: string;
}

export interface EmailPreviewResponse {
  flow_id: string;
  step_id: string;
  subject: string;
  preheader: string;
  text: string;
  html: string;
}

export interface EmailOutcomeResponse {
  customer_id: number;
  flow_id: string;
  step_id: string;
  subject: string;
  reason: string;
  status: string;
  event_id: number | null;
}

export interface EmailRunResponse {
  dry_run: boolean;
  transport: string;
  count: number;
  emails: EmailOutcomeResponse[];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_PREFIX}${path}`, {
      cache: "no-store",
      ...init,
      headers: { Accept: "application/json", ...init?.headers },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new Error("Careloop API is unavailable. Check the backend and try again.");
  }
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Careloop API request failed (${response.status})${detail ? `: ${detail.slice(0, 180)}` : ""}`,
    );
  }
  return (await response.json()) as T;
}

function post<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export const emailApi = {
  getFlows: (signal?: AbortSignal) => request<EmailFlowResponse[]>("/emails/flows", { signal }),
  getEvents: (signal?: AbortSignal) =>
    request<EmailEventResponse[]>("/emails/events?limit=25", { signal }),
  getPreview: (flowId: string, stepId: string, signal?: AbortSignal) =>
    request<EmailPreviewResponse>(
      `/emails/flows/${encodeURIComponent(flowId)}/steps/${encodeURIComponent(stepId)}/preview`,
      { signal },
    ),
  runTriggers: (dryRun: boolean) => post<EmailRunResponse>("/emails/run", { dry_run: dryRun }),
  sendFeatureUpdate: (campaignKey: string, dryRun: boolean) =>
    post<EmailRunResponse>("/emails/feature-update", {
      campaign_key: campaignKey,
      dry_run: dryRun,
    }),
};
