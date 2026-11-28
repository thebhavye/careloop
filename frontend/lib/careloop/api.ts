import type {
  Conversation,
  ConversationDetail,
  ConversationMessage,
  Customer,
  SupportTicket,
  TicketPriority,
  TicketStatus,
} from "@/lib/careloop/types";

/** Response contracts returned by the existing FastAPI read endpoints. */
export type CustomerResponse = Customer;
export type ConversationResponse = Conversation;
export type SupportTicketResponse = SupportTicket;
export type ConversationDetailResponse = ConversationDetail;
export type ConversationMessageResponse = ConversationMessage;

async function postJson<T>(
  path: string,
  body: unknown,
  signal?: AbortSignal,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_PREFIX}${path}`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal,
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

async function patchJson<T>(
  path: string,
  body: unknown,
  signal?: AbortSignal,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_PREFIX}${path}`, {
      method: "PATCH",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal,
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

export interface CareloopAdminData {
  customers: CustomerResponse[];
  conversations: ConversationResponse[];
  tickets: SupportTicketResponse[];
  health: { status: string; api: string; database: string };
}

const API_PREFIX = "/careloop-api";

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_PREFIX}${path}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal,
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

async function getAll<T>(path: string, signal?: AbortSignal): Promise<T[]> {
  const pageSize = 100;
  const records: T[] = [];
  for (let skip = 0; ; skip += pageSize) {
    const page = await getJson<T[]>(`${path}?skip=${skip}&limit=${pageSize}`, signal);
    records.push(...page);
    if (page.length < pageSize) return records;
  }
}

export const careloopApi = {
  getCustomers: (signal?: AbortSignal) => getAll<CustomerResponse>("/api/v1/customers", signal),
  getConversations: (signal?: AbortSignal) => getAll<ConversationResponse>("/api/v1/conversations", signal),
  getTickets: (signal?: AbortSignal) => getAll<SupportTicketResponse>("/api/v1/tickets", signal),
  getHealth: (signal?: AbortSignal) => getJson<{ status: string; api: string; database: string }>("/health", signal),

  getConversationDetail: (conversationId: number, signal?: AbortSignal) =>
    getJson<ConversationDetailResponse>(`/api/v1/conversations/${conversationId}`, signal),

  addMessage: (
    conversationId: number,
    role: "customer" | "assistant" | "agent" | "system",
    content: string,
    signal?: AbortSignal,
    authorName?: string,
  ) =>
    postJson<ConversationMessageResponse>(
      `/api/v1/conversations/${conversationId}/messages`,
      authorName ? { role, content, author_name: authorName } : { role, content },
      signal,
    ),

  patchTicket: (
    ticketId: number,
    update: { status?: TicketStatus; priority?: TicketPriority },
    signal?: AbortSignal,
  ) =>
    patchJson<SupportTicketResponse>(`/api/v1/tickets/${ticketId}`, update, signal),

  getAdminData: async (signal?: AbortSignal): Promise<CareloopAdminData> => {
    const [customers, conversations, tickets, health] = await Promise.all([
      careloopApi.getCustomers(signal),
      careloopApi.getConversations(signal),
      careloopApi.getTickets(signal),
      careloopApi.getHealth(signal),
    ]);
    return { customers, conversations, tickets, health };
  },
};
