"use client";

import { useCallback, useEffect, useState } from "react";

import { ApiDataState } from "@/components/careloop/api-state";
import { InboxIcon, MailIcon, ShieldIcon } from "@/components/careloop/icons";
import {
  CareBadge,
  CareButton,
  CareCard,
  EmailEventStatusBadge,
  EmptyState,
  PageHeader,
  SectionHeading,
} from "@/components/careloop/ui";
import { careloopApi, type CustomerResponse } from "@/lib/careloop/api";
import {
  emailApi,
  type EmailEventResponse,
  type EmailFlowResponse,
  type EmailPreviewResponse,
  type EmailRunResponse,
} from "@/lib/careloop/email-api";
import { formatDateTime } from "@/lib/careloop/format";
import { cn } from "@/lib/utils";

interface EmailData {
  flows: EmailFlowResponse[];
  events: EmailEventResponse[];
  customers: CustomerResponse[];
}

const TRIGGER_KIND_LABELS: Record<EmailFlowResponse["trigger_kind"], string> = {
  event: "Event trigger",
  schedule: "Scheduled trigger",
  manual: "Manual trigger",
};

function useEmailData() {
  const [data, setData] = useState<EmailData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [requestId, setRequestId] = useState(0);

  const reload = useCallback(() => setRequestId((current) => current + 1), []);
  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    reload();
  }, [reload]);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      emailApi.getFlows(controller.signal),
      emailApi.getEvents(controller.signal),
      careloopApi.getCustomers(controller.signal),
    ])
      .then(([flows, events, customers]) => {
        setData({ flows, events, customers });
        setLoading(false);
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        setError(reason instanceof Error ? reason.message : "Unable to load email data.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [requestId]);

  return { data, error, loading, retry, reload };
}

function EmailPreviewFrame({ flowId, stepId }: { flowId: string; stepId: string }) {
  const key = `${flowId}/${stepId}`;
  const [loaded, setLoaded] = useState<{
    key: string;
    preview?: EmailPreviewResponse;
    error?: string;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    emailApi
      .getPreview(flowId, stepId, controller.signal)
      .then((preview) => setLoaded({ key: `${flowId}/${stepId}`, preview }))
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        setLoaded({
          key: `${flowId}/${stepId}`,
          error: reason instanceof Error ? reason.message : "Unable to load the preview.",
        });
      });
    return () => controller.abort();
  }, [flowId, stepId]);

  const current = loaded?.key === key ? loaded : null;
  if (current?.error) {
    return <p className="p-6 text-center text-xs text-care-red">{current.error}</p>;
  }
  if (!current?.preview) {
    return (
      <p role="status" className="p-6 text-center text-xs text-care-muted">
        Rendering email…
      </p>
    );
  }
  return (
    <iframe
      title={`Email preview: ${current.preview.subject}`}
      sandbox=""
      srcDoc={current.preview.html}
      className="h-[620px] w-full bg-white"
    />
  );
}

function RunResult({ result }: { result: EmailRunResponse }) {
  const verb = result.dry_run ? "would send" : "processed";
  return (
    <div role="status" className="border-t border-care-line px-4 py-3 sm:px-5">
      <p className="text-xs font-medium text-care-ink">
        {result.count === 0
          ? "Nothing is due. Every customer is up to date."
          : `${result.count} email${result.count === 1 ? "" : "s"} ${verb} (transport: ${result.transport}).`}
      </p>
      {result.emails.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {result.emails.map((email) => (
            <li
              key={`${email.customer_id}-${email.step_id}-${email.flow_id}`}
              className="text-[0.6875rem] leading-relaxed text-care-soft"
            >
              <span className="font-medium text-care-ink">
                Customer #{email.customer_id} · {email.subject}
              </span>{" "}
              — {email.reason} ({email.status})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function EmailsView() {
  const { data, error, loading, retry, reload } = useEmailData();
  const [selectedFlowId, setSelectedFlowId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [campaignKey, setCampaignKey] = useState("friday-summary");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<EmailRunResponse | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (loading || error || !data) {
    return <ApiDataState loading={loading} error={error} retry={retry} />;
  }

  const { flows, events, customers } = data;
  const flow = flows.find((item) => item.id === selectedFlowId) ?? flows[0];
  if (!flow) {
    return (
      <CareCard>
        <EmptyState
          icon={<MailIcon className="h-4 w-4" />}
          title="No email flows"
          description="The API returned no lifecycle flows."
        />
      </CareCard>
    );
  }
  const step = flow.steps[Math.min(stepIndex, flow.steps.length - 1)];
  const customerById = new Map(customers.map((item) => [item.id, item]));
  const flowNames = new Map(flows.map((item) => [item.id, item.name]));
  const totalSent = flows.reduce((sum, item) => sum + item.sent_count, 0);
  const validCampaign = /^[A-Za-z0-9_.-]{1,64}$/.test(campaignKey);

  async function runAction(action: () => Promise<EmailRunResponse>) {
    setBusy(true);
    setActionError(null);
    try {
      const response = await action();
      setResult(response);
      if (!response.dry_run) reload();
    } catch (reason) {
      setResult(null);
      setActionError(reason instanceof Error ? reason.message : "The request failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Lifecycle"
        title="Email center"
        description="Every email in the four lifecycle flows, the exact rule that triggers it, and the log of what the engine has sent."
        meta={
          <>
            <CareBadge tone="brand" dot>
              Live API · {flows.length} flows · {totalSent} emails recorded
            </CareBadge>
            <span className="text-xs text-care-muted">
              Previews are rendered by the backend, exactly as sent.
            </span>
          </>
        }
      />

      <CareCard className="overflow-hidden">
        <SectionHeading
          title="Run triggers"
          description="The scheduled sweep sends every due welcome follow-up, inactivity nudge, and offboarding email. Running it twice never sends a duplicate."
        />
        <div className="flex flex-col gap-3 border-t border-care-line px-4 py-3 sm:px-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <CareButton
              variant="secondary"
              disabled={busy}
              onClick={() => runAction(() => emailApi.runTriggers(true))}
            >
              Preview what is due
            </CareButton>
            <CareButton disabled={busy} onClick={() => runAction(() => emailApi.runTriggers(false))}>
              Run triggers now
            </CareButton>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-[0.6875rem] text-care-muted">
              <span className="mb-1 block font-medium">Feature update campaign key</span>
              <input
                value={campaignKey}
                onChange={(event) => setCampaignKey(event.target.value)}
                aria-invalid={!validCampaign}
                className="h-9 w-48 rounded-lg border border-care-line bg-care-surface px-2.5 text-xs text-care-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-care-brand/30"
              />
            </label>
            <CareButton
              variant="secondary"
              disabled={busy || !validCampaign}
              onClick={() => runAction(() => emailApi.sendFeatureUpdate(campaignKey, true))}
            >
              Preview audience
            </CareButton>
            <CareButton
              variant="secondary"
              disabled={busy || !validCampaign}
              onClick={() => runAction(() => emailApi.sendFeatureUpdate(campaignKey, false))}
            >
              Send feature update
            </CareButton>
          </div>
        </div>
        {actionError && (
          <p role="alert" className="border-t border-care-line px-4 py-3 text-xs text-care-red sm:px-5">
            {actionError}
          </p>
        )}
        {result && <RunResult result={result} />}
        <div className="flex items-start gap-2.5 border-t border-care-line bg-care-brand-soft/60 px-4 py-3 sm:px-5">
          <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-care-brand" />
          <p className="text-[0.6875rem] leading-relaxed text-care-brand-strong sm:text-xs">
            With the default <span className="font-semibold">outbox</span> transport, emails are
            recorded with status &quot;logged&quot; and nothing leaves this machine. Set
            EMAIL_TRANSPORT=smtp to deliver them.
          </p>
        </div>
      </CareCard>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,370px)_minmax(0,1fr)]">
        <CareCard className="min-w-0 overflow-hidden">
          <SectionHeading title="Flows" description="Select a flow to see its trigger and emails." />
          <ul className="divide-y divide-care-line">
            {flows.map((item) => {
              const selected = item.id === flow.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFlowId(item.id);
                      setStepIndex(0);
                    }}
                    aria-pressed={selected}
                    className={cn(
                      "block w-full border-l-2 px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-care-brand/30",
                      selected
                        ? "border-care-brand bg-care-brand-soft/40"
                        : "border-transparent hover:bg-care-surface-soft",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="truncate text-sm font-medium text-care-ink">{item.name}</span>
                      <CareBadge tone="neutral">{TRIGGER_KIND_LABELS[item.trigger_kind]}</CareBadge>
                    </div>
                    <p className="mt-2 text-[0.6875rem] leading-relaxed text-care-muted">
                      {item.trigger}
                    </p>
                    <p className="mt-2 text-[0.625rem] text-care-muted">
                      {item.steps.length} email{item.steps.length === 1 ? "" : "s"} ·{" "}
                      {item.sent_count} recorded
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        </CareCard>

        <div className="min-w-0 space-y-4">
          <CareCard className="p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-care-ink">{flow.name}</h2>
              <CareBadge tone="brand">{TRIGGER_KIND_LABELS[flow.trigger_kind]}</CareBadge>
            </div>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-care-muted">{flow.purpose}</p>
            <dl className="mt-4 grid gap-3 border-t border-care-line pt-3 sm:grid-cols-[1fr_2fr]">
              <div>
                <dt className="text-[0.625rem] font-medium uppercase tracking-[0.1em] text-care-muted">
                  Audience
                </dt>
                <dd className="mt-1 text-[0.6875rem] leading-relaxed text-care-soft">
                  {flow.audience}
                </dd>
              </div>
              <div>
                <dt className="text-[0.625rem] font-medium uppercase tracking-[0.1em] text-care-muted">
                  Trigger logic
                </dt>
                <dd className="mt-1">
                  <ul className="list-disc space-y-1 pl-4 text-[0.6875rem] leading-relaxed text-care-soft">
                    {flow.trigger_logic.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </CareCard>

          <CareCard className="min-w-0 overflow-hidden">
            <div className="border-b border-care-line px-4 py-3 sm:px-5">
              <h2 className="text-sm font-semibold text-care-ink">Email preview</h2>
              <p className="mt-0.5 text-xs text-care-muted">
                Subject: <span className="font-medium text-care-ink">{step.subject}</span> ·
                Preheader: {step.preheader}
              </p>
            </div>
            <div className="overflow-x-auto border-b border-care-line bg-care-surface-soft px-3 py-2.5">
              <div role="group" aria-label="Email steps" className="flex min-w-max items-center gap-1">
                {flow.steps.map((item, index) => {
                  const active = item.id === step.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStepIndex(index)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-lg px-2.5 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-care-brand/30",
                        active
                          ? "bg-care-surface text-care-ink shadow-sm"
                          : "text-care-muted hover:bg-care-surface/70 hover:text-care-ink",
                      )}
                    >
                      <span className="block whitespace-nowrap text-[0.6875rem] font-medium">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block whitespace-nowrap text-[0.625rem] text-care-muted">
                        {item.delay_label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <EmailPreviewFrame flowId={flow.id} stepId={step.id} />
          </CareCard>
        </div>
      </div>

      <CareCard className="overflow-hidden">
        <SectionHeading
          title="Sent log"
          description="The latest emails the engine recorded, with the rule that fired each one."
        />
        {events.length === 0 ? (
          <EmptyState
            icon={<InboxIcon className="h-4 w-4" />}
            title="No emails recorded yet"
            description="Create a customer or run the triggers to see emails appear here."
          />
        ) : (
          <ul className="divide-y divide-care-line">
            {events.map((event) => {
              const customer = customerById.get(event.customer_id);
              return (
                <li
                  key={event.id}
                  className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:px-5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-care-ink">
                      {event.subject ?? flowNames.get(event.event_type) ?? event.event_type}
                    </p>
                    <p className="mt-0.5 text-[0.6875rem] text-care-muted">
                      {customer ? `${customer.name} · ${customer.email}` : `Customer #${event.customer_id}`}
                      {" · "}
                      {flowNames.get(event.event_type) ?? event.event_type}
                    </p>
                    {event.trigger_reason && (
                      <p className="mt-0.5 text-[0.6875rem] text-care-soft">
                        Why: {event.trigger_reason}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <EmailEventStatusBadge status={event.status} />
                    <span className="text-[0.6875rem] text-care-muted">
                      {formatDateTime(event.created_at)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div className="border-t border-care-line px-4 py-2.5 text-[0.6875rem] text-care-muted sm:px-5">
          Showing the latest {events.length} recorded emails (times in UTC)
        </div>
      </CareCard>
    </div>
  );
}
