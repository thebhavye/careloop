"use client";

import Link from "next/link";
import { useState } from "react";

import { ActivityIcon } from "@/components/careloop/activity-icon";
import { ApiDataState } from "@/components/careloop/api-state";
import { ArrowRightIcon, ChevronRightIcon, CustomersIcon, InboxIcon, TicketsIcon } from "@/components/careloop/icons";
import { Drawer } from "@/components/careloop/drawer";
import { CareBadge, CareButton, CareButtonLink, CareCard, ConversationStatusBadge, CustomerAvatar, CustomerStatusBadge, EmptyState, FilterTabs, MetaItem, PageHeader, SearchField, SectionHeading, TicketPriorityBadge, TicketStatusBadge } from "@/components/careloop/ui";
import { useAdminData } from "@/lib/careloop/use-admin-data";
import { formatDate, formatDateTime } from "@/lib/careloop/format";
import { CUSTOMER_STATUS_LABELS, CUSTOMER_STATUS_ORDER } from "@/lib/careloop/demo-data";
import type { CustomerStatus } from "@/lib/careloop/types";

type StatusFilter = "all" | CustomerStatus;

export function CustomersView() {
  const { data, error, loading, retry } = useAdminData();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  if (loading || error || !data) return <ApiDataState loading={loading} error={error} retry={retry} />;

  const { customers, conversations, tickets } = data;
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = customers.filter((customer) =>
    (status === "all" || customer.status === status) &&
    (!normalizedQuery || customer.name.toLowerCase().includes(normalizedQuery) || customer.email.toLowerCase().includes(normalizedQuery)),
  );
  const selected = customers.find((customer) => customer.id === selectedId) ?? null;
  const selectedConversations = selected ? conversations.filter((item) => item.customer_id === selected.id) : [];
  const selectedTickets = selected ? tickets.filter((item) => item.customer_id === selected.id) : [];
  const statusOptions = [
    { value: "all" as const, label: "All", count: customers.length },
    ...CUSTOMER_STATUS_ORDER.map((value) => ({ value, label: CUSTOMER_STATUS_LABELS[value], count: customers.filter((item) => item.status === value).length })),
  ];
  const customerConversations = (customerId: number) => conversations.filter((item) => item.customer_id === customerId);
  const customerTickets = (customerId: number) => tickets.filter((item) => item.customer_id === customerId);
  const activity = selected ? [
    ...selectedConversations.map((item) => ({ id: `c-${item.id}`, title: `Conversation #${item.id}`, detail: `Conversation ${item.status}`, at: item.updated_at, kind: "conversation" as const })),
    ...selectedTickets.map((item) => ({ id: `t-${item.id}`, title: `Ticket #${item.id}`, detail: `${item.status.replace("_", " ")} · ${item.priority} priority`, at: item.created_at, kind: "ticket" as const })),
  ].sort((a, b) => b.at.localeCompare(a.at)) : [];
  const clearFilters = () => { setQuery(""); setStatus("all"); };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader eyebrow="Customer operations" title="Customers" description="Search the customer directory, filter by lifecycle status, and open a record to review its conversations and support tickets." meta={<><CareBadge tone="brand" dot>Live API data · {customers.length} customers</CareBadge><span className="text-xs text-care-muted">Customer and related record counts come from the Careloop API.</span></>} actions={<CareButtonLink href="/admin/conversations" variant="secondary" size="md">Open conversations</CareButtonLink>} />
      <CareCard className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-care-line px-4 py-3.5 sm:px-5 xl:flex-row xl:items-center xl:justify-between">
          <SearchField value={query} onChange={setQuery} placeholder="Search by name or email" label="Search customers by name or email" className="w-full xl:max-w-xs" />
          <FilterTabs label="Filter customers by status" options={statusOptions} value={status} onChange={setStatus} />
        </div>
        {customers.length === 0 ? <EmptyState icon={<CustomersIcon className="h-4 w-4" />} title="No customers yet" description="Customers from the connected Careloop database will appear here." /> : filtered.length === 0 ? <EmptyState icon={<CustomersIcon className="h-4 w-4" />} title="No customers match these filters" description="Try a different name or email, or reset the lifecycle filter." action={<CareButton variant="secondary" onClick={clearFilters}>Clear filters</CareButton>} /> : <>
          <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[680px] border-collapse text-left"><thead><tr className="border-b border-care-line bg-care-surface-soft text-[0.625rem] uppercase tracking-[0.1em] text-care-muted"><th className="px-4 py-2.5 font-medium sm:px-5">Customer</th><th className="px-4 py-2.5 font-medium">Status</th><th className="px-4 py-2.5 font-medium">Conversations</th><th className="px-4 py-2.5 font-medium">Open tickets</th><th className="px-4 py-2.5 font-medium">Last active</th><th className="px-4 py-2.5 sm:px-5"><span className="sr-only">Open customer</span></th></tr></thead><tbody className="divide-y divide-care-line">{filtered.map((customer) => <tr key={customer.id} className="transition-colors hover:bg-care-surface-soft"><td className="px-4 py-3 sm:px-5"><button type="button" onClick={() => setSelectedId(customer.id)} className="flex min-w-0 items-center gap-3 text-left"><CustomerAvatar id={customer.id} name={customer.name} size="sm"/><span className="min-w-0"><span className="block truncate text-[0.8125rem] font-medium text-care-ink">{customer.name}</span><span className="block truncate text-[0.6875rem] text-care-muted">{customer.email}</span></span></button></td><td className="px-4 py-3"><CustomerStatusBadge status={customer.status}/></td><td className="px-4 py-3 text-sm tabular-nums text-care-soft">{customerConversations(customer.id).length}</td><td className="px-4 py-3 text-sm tabular-nums text-care-soft">{customerTickets(customer.id).filter((item) => item.status !== "resolved").length}</td><td className="px-4 py-3 text-[0.8125rem] text-care-muted">{customer.last_active_at ? <span title={formatDateTime(customer.last_active_at)}>{formatDateTime(customer.last_active_at)}</span> : "Never active"}</td><td className="px-4 py-3 text-right sm:px-5"><button type="button" onClick={() => setSelectedId(customer.id)} aria-label={`Open ${customer.name}`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-care-muted hover:bg-care-brand-soft hover:text-care-brand"><ChevronRightIcon className="h-4 w-4"/></button></td></tr>)}</tbody></table></div>
          <ul className="divide-y divide-care-line md:hidden">{filtered.map((customer) => <li key={customer.id}><button type="button" onClick={() => setSelectedId(customer.id)} className="flex w-full items-start gap-3 px-4 py-3 text-left"><CustomerAvatar id={customer.id} name={customer.name} size="sm"/><span className="min-w-0 flex-1"><span className="flex items-start justify-between gap-2"><span className="truncate text-[0.8125rem] font-medium text-care-ink">{customer.name}</span><CustomerStatusBadge status={customer.status}/></span><span className="mt-0.5 block truncate text-[0.6875rem] text-care-muted">{customer.email}</span><span className="mt-1.5 flex flex-wrap gap-x-3 text-[0.6875rem] text-care-muted"><span>{customerConversations(customer.id).length} conversations</span><span>{customerTickets(customer.id).filter((item) => item.status !== "resolved").length} open tickets</span><span>{customer.last_active_at ? formatDateTime(customer.last_active_at) : "Never active"}</span></span></span></button></li>)}</ul>
        </>}
        <div className="flex items-center justify-between gap-3 border-t border-care-line px-4 py-2.5 text-[0.6875rem] text-care-muted sm:px-5"><span>Showing {filtered.length} of {customers.length} customers</span><Link href="/admin/conversations" className="inline-flex items-center gap-1 font-medium text-care-brand hover:underline">Conversations<ArrowRightIcon className="h-3.5 w-3.5"/></Link></div>
      </CareCard>
      <Drawer open={selected !== null} onClose={() => setSelectedId(null)} title={selected?.name ?? "Customer"} description={selected?.email} headerAction={selected ? <CustomerStatusBadge status={selected.status}/> : null} footer={<p className="text-[0.6875rem] leading-relaxed text-care-muted">Customer record loaded from the API. Email history is unavailable because no email events endpoint is connected.</p>}>
        {selected && <div className="space-y-4 p-4 sm:p-5"><CareCard className="p-4"><dl className="grid grid-cols-2 gap-x-4 gap-y-3"><MetaItem label="Customer ID" value={`#${selected.id}`}/><MetaItem label="Created" value={formatDate(selected.created_at)}/><MetaItem label="Last active" value={selected.last_active_at ? formatDateTime(selected.last_active_at) : "Never active"}/><MetaItem label="Lifecycle" value={<CustomerStatusBadge status={selected.status}/>}/></dl><div className="mt-4 grid grid-cols-2 gap-2 border-t border-care-line pt-3"><div className="rounded-lg bg-care-surface-soft p-2.5"><p className="text-base font-semibold tabular-nums text-care-ink">{selectedConversations.length}</p><p className="text-[0.625rem] text-care-muted">Conversations</p></div><div className="rounded-lg bg-care-surface-soft p-2.5"><p className="text-base font-semibold tabular-nums text-care-ink">{selectedTickets.filter((item) => item.status !== "resolved").length}</p><p className="text-[0.625rem] text-care-muted">Open tickets</p></div></div></CareCard>
          <CareCard className="overflow-hidden"><SectionHeading title="Recent activity" description="Updates available from the connected customer, conversation, and ticket records."/>{activity.length ? <ol className="divide-y divide-care-line">{activity.map((item) => <li key={item.id} className="flex items-start gap-3 px-4 py-2.5"><ActivityIcon kind={item.kind}/><div className="min-w-0 flex-1"><p className="truncate text-xs font-medium text-care-ink">{item.title}</p><p className="mt-0.5 truncate text-[0.6875rem] text-care-muted">{item.detail}</p></div><time className="shrink-0 text-[0.6875rem] text-care-muted" dateTime={item.at}>{formatDateTime(item.at)}</time></li>)}</ol> : <EmptyState icon={<InboxIcon className="h-4 w-4"/>} title="No activity yet" description="No conversations or tickets are linked to this customer." className="py-8"/>}</CareCard>
          <CareCard className="overflow-hidden"><SectionHeading title="Conversations" description={`${selectedConversations.length} linked record${selectedConversations.length === 1 ? "" : "s"}.`}/>{selectedConversations.length ? <ul className="divide-y divide-care-line">{selectedConversations.map((item) => <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-2.5"><div><p className="text-xs font-medium text-care-ink">Conversation #{item.id}</p><p className="mt-0.5 text-[0.6875rem] text-care-muted">Updated {formatDateTime(item.updated_at)}</p></div><ConversationStatusBadge status={item.status}/></li>)}</ul> : <EmptyState title="No conversations" description="No customer threads are linked to this record." className="py-8"/>}</CareCard>
          <CareCard className="overflow-hidden"><SectionHeading title="Support tickets" description={`${selectedTickets.length} linked record${selectedTickets.length === 1 ? "" : "s"}.`}/>{selectedTickets.length ? <ul className="divide-y divide-care-line">{selectedTickets.map((item) => <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-2.5"><div><p className="text-xs font-medium text-care-ink">Ticket #{item.id}{item.conversation_id !== null ? ` · Conversation #${item.conversation_id}` : ""}</p><p className="mt-1 text-[0.6875rem] text-care-muted">{formatDate(item.created_at)}</p></div><div className="flex flex-wrap gap-1.5"><TicketStatusBadge status={item.status}/><TicketPriorityBadge priority={item.priority}/></div></li>)}</ul> : <EmptyState icon={<TicketsIcon className="h-4 w-4"/>} title="No support tickets" description="No ticket has been raised for this customer." className="py-8"/>}</CareCard></div>}
      </Drawer>
    </div>
  );
}
