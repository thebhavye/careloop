"use client";

import Link from "next/link";
import { useState } from "react";

import {
  ArrowUpRightIcon,
  ConversationsIcon,
  InboxIcon,
} from "@/components/careloop/icons";
import { Drawer } from "@/components/careloop/drawer";
import { ApiDataState } from "@/components/careloop/api-state";
import {
  CareBadge,
  CareButtonLink,
  CareCard,
  ConversationStatusBadge,
  CustomerAvatar,
  EmptyState,
  FilterTabs,
  PageHeader,
  SearchField,
} from "@/components/careloop/ui";
import {
  CONVERSATION_STATUS_LABELS,
  CONVERSATION_STATUS_ORDER,
} from "@/lib/careloop/demo-data";
import { useAdminData } from "@/lib/careloop/use-admin-data";
import { formatDateTime } from "@/lib/careloop/format";
import type { Conversation, ConversationStatus, Customer } from "@/lib/careloop/types";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | ConversationStatus;

function ConversationDetail({
  conversation,
  customer,
}: {
  conversation: Conversation;
  customer: Customer;
}) {
  return (
    <div className="flex flex-col lg:h-full lg:min-h-0">
      <div className="shrink-0 border-b border-care-line bg-care-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <CustomerAvatar id={customer.id} name={customer.name} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-care-ink">
            {customer.name}
              </p>
              <p className="truncate text-xs text-care-muted">{customer.email}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ConversationStatusBadge status={conversation.status} />
            <CareBadge tone="neutral">Read-only</CareBadge>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[0.6875rem] text-care-muted">
          <span>Conversation #{conversation.id}</span>
          <span>Started {formatDateTime(conversation.created_at)}</span>
          <span>Customer ID #{conversation.customer_id}</span>
          <span>Updated {formatDateTime(conversation.updated_at)}</span>
          <span>
          Message history unavailable
          </span>
          <Link
            href="/admin/customers"
            className="inline-flex items-center gap-1 font-medium text-care-brand hover:underline"
          >
            Customer directory
            <ArrowUpRightIcon className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <div className="bg-care-bg p-4 sm:p-5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        {(
          <EmptyState
            icon={<InboxIcon className="h-4 w-4" />}
            title="Transcript not available"
            description="The conversations API does not currently expose message records, so no transcript is shown."
          />
        )}
      </div>

      <div className="shrink-0 border-t border-care-line bg-care-surface px-4 py-3 text-center">
        <p className="text-[0.6875rem] leading-relaxed text-care-muted">
          Conversation details are read-only. Message history and reply tools
          are not exposed by the connected API.
        </p>
      </div>
    </div>
  );
}

export function ConversationsView() {
  const { data, error, loading, retry } = useAdminData();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  if (loading || error || !data) return <ApiDataState loading={loading} error={error} retry={retry} />;
  const { conversations, customers } = data;
  const customerById = new Map(customers.map((customer) => [customer.id, customer]));
  const previewFor = (id: number) => `Conversation #${id}`;

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = [...conversations]
    .filter((conversation) => {
      const customer = customerById.get(conversation.customer_id);
      const matchesStatus = status === "all" || conversation.status === status;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        (customer?.name.toLowerCase().includes(normalizedQuery) ?? false) ||
        (customer?.email.toLowerCase().includes(normalizedQuery) ?? false) ||
        previewFor(conversation.id)
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesStatus && matchesQuery;
    })
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));

  const selected =
    filtered.find((conversation) => conversation.id === selectedId) ??
    filtered[0] ??
    null;
  const selectedCustomer = selected
    ? customerById.get(selected.customer_id) ?? { id: selected.customer_id, name: `Customer #${selected.customer_id}`, email: "", status: "active" as const, created_at: selected.created_at, last_active_at: null }
    : null;
  const activeThreads = conversations.filter(
    (conversation) => conversation.status !== "resolved",
  ).length;

  const statusOptions: Array<{
    value: StatusFilter;
    label: string;
    count: number;
  }> = [
    { value: "all", label: "All", count: conversations.length },
    ...CONVERSATION_STATUS_ORDER.map((value) => ({
      value,
      label: CONVERSATION_STATUS_LABELS[value],
      count: conversations.filter((item) => item.status === value).length,
    })),
  ];

  function handleSelect(conversationId: number) {
    setSelectedId(conversationId);
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1023px)").matches
    ) {
      setMobileDetailOpen(true);
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Customer operations"
        title="Conversations"
        description="Browse backend conversations, filter by status, and inspect their customer IDs and timestamps."
        meta={
          <>
            <CareBadge tone="neutral" dot>
              Live API · {activeThreads} active threads
            </CareBadge>
            <span className="text-xs text-care-muted">
              Message records are not currently exposed by the API.
            </span>
          </>
        }
        actions={
          <CareButtonLink href="/admin/tickets" variant="secondary" size="md">
            Support queue
          </CareButtonLink>
        }
      />

        <CareCard className="min-w-0 overflow-hidden">
        <div className="grid min-w-0 lg:h-[calc(100vh-20rem)] lg:min-h-[540px] lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
          <div className="flex min-h-0 min-w-0 flex-col border-b border-care-line lg:border-b-0 lg:border-r">
            <div className="shrink-0 space-y-2.5 border-b border-care-line p-3">
              <SearchField
                value={query}
                onChange={setQuery}
                placeholder="Search customer or conversation ID"
                label="Search conversations by customer or conversation ID"
              />
              <FilterTabs
                label="Filter conversations by status"
                options={statusOptions}
                value={status}
                onChange={setStatus}
              />
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <EmptyState icon={<ConversationsIcon className="h-4 w-4" />} title="No conversations yet" description="Conversations from the connected Careloop database will appear here." />
              ) : filtered.length === 0 ? (
                <EmptyState
                  icon={<ConversationsIcon className="h-4 w-4" />}
                  title="No conversations found"
                  description="No thread matches this search or status filter. Try a different customer or reset the filter."
                />
              ) : (
                <ul className="divide-y divide-care-line">
                  {filtered.map((conversation) => {
                    const customer = customerById.get(conversation.customer_id) ?? { id: conversation.customer_id, name: `Customer #${conversation.customer_id}`, email: "", status: "active" as const, created_at: conversation.created_at, last_active_at: null };
                    const isSelected = selected?.id === conversation.id;

                    return (
                      <li key={conversation.id}>
                        <button
                          type="button"
                          onClick={() => handleSelect(conversation.id)}
                          aria-pressed={isSelected}
                          className={cn(
                            "flex w-full gap-2.5 border-l-2 px-3 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-care-brand/30",
                            isSelected
                              ? "border-care-brand bg-care-brand-soft/45"
                              : "border-transparent hover:bg-care-surface-soft",
                          )}
                        >
                          <CustomerAvatar
                            id={customer.id}
                            name={customer.name}
                            size="sm"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-baseline justify-between gap-2">
                              <span className="truncate text-[0.8125rem] font-medium text-care-ink">
                                {customer.name}
                              </span>
                              <span className="shrink-0 text-[0.625rem] text-care-muted">
                                {formatDateTime(conversation.updated_at)}
                              </span>
                            </span>
                            <span className="mt-0.5 block truncate text-[0.6875rem] text-care-muted">
                              Customer ID #{conversation.customer_id} · Updated {formatDateTime(conversation.updated_at)}
                            </span>
                            <span className="mt-1.5 flex items-center justify-between gap-2">
                              <ConversationStatusBadge
                                status={conversation.status}
                              />
                              <span className="text-[0.625rem] text-care-muted">
                                No transcript API
                              </span>
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="shrink-0 border-t border-care-line px-3 py-2.5 text-[0.6875rem] text-care-muted">
              Showing {filtered.length} of {conversations.length} conversations
            </div>
          </div>

          <div className="hidden min-h-0 min-w-0 lg:block">
            {selected && selectedCustomer ? (
              <ConversationDetail
                conversation={selected}
                customer={selectedCustomer}
              />
            ) : (
              <EmptyState
                icon={<InboxIcon className="h-4 w-4" />}
                title="Select a conversation"
                description="Choose a thread from the list to read its transcript."
                className="h-full"
              />
            )}
          </div>
        </div>
      </CareCard>

      <Drawer
        open={mobileDetailOpen && selected !== null}
        onClose={() => setMobileDetailOpen(false)}
        title={
          selected ? `Conversation #${selected.id}` : "Conversation preview"
        }
        description={selectedCustomer?.name}
        size="lg"
      >
        {selected && selectedCustomer && (
          <ConversationDetail
            conversation={selected}
            customer={selectedCustomer}
          />
        )}
      </Drawer>
    </div>
  );
}
