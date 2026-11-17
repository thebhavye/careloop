"use client";

import { useState } from "react";

import {
  BellIcon,
  CheckCircleIcon,
  ConversationsIcon,
  CustomersIcon,
  InfoIcon,
  MailIcon,
  PlugIcon,
  ShieldIcon,
  TicketsIcon,
} from "@/components/careloop/icons";
import {
  CareBadge,
  CareButton,
  CareCard,
  DemoTag,
  PageHeader,
  SectionHeading,
  Toggle,
} from "@/components/careloop/ui";
import { TICKET_PRIORITY_LABELS } from "@/lib/careloop/demo-data";
import type { TicketPriority } from "@/lib/careloop/types";
import { cn } from "@/lib/utils";

type WorkspaceForm = {
  name: string;
  slug: string;
  email: string;
  timezone: string;
  hours: string;
};

type SupportPreferences = {
  defaultPriority: TicketPriority;
  responseTarget: string;
  autoClose: boolean;
  requirePriority: boolean;
};

type NotificationPreferences = {
  newConversation: boolean;
  urgentTicket: boolean;
  dailyDigest: boolean;
  emailFailures: boolean;
};

const INITIAL_WORKSPACE: WorkspaceForm = {
  name: "Careloop Support",
  slug: "careloop-support",
  email: "support@careloop.app",
  timezone: "Europe/London",
  hours: "Mon–Fri, 09:00–18:00",
};

const INITIAL_SUPPORT: SupportPreferences = {
  defaultPriority: "normal",
  responseTarget: "4 hours",
  autoClose: true,
  requirePriority: true,
};

const INITIAL_NOTIFICATIONS: NotificationPreferences = {
  newConversation: true,
  urgentTicket: true,
  dailyDigest: false,
  emailFailures: true,
};

const fieldClasses =
  "mt-1.5 h-10 w-full rounded-lg border border-care-line-strong bg-care-surface px-3 text-sm text-care-ink transition-colors placeholder:text-care-muted/80 focus-visible:border-care-brand/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-care-brand/20";

function TextField({
  id,
  label,
  value,
  onChange,
  hint,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-medium text-care-soft"
      >
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={fieldClasses}
      />
      {hint && <p className="mt-1 text-[0.625rem] text-care-muted">{hint}</p>}
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-medium text-care-soft"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(fieldClasses, "appearance-auto pr-2")}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const integrations = [
  {
    name: "Slack",
    description:
      "Send urgent ticket alerts and daily queue summaries into a support channel.",
    icon: ConversationsIcon,
  },
  {
    name: "Linear",
    description:
      "Create an engineering issue from a support ticket and sync its status back.",
    icon: TicketsIcon,
  },
  {
    name: "HubSpot",
    description:
      "Attach lifecycle status and recent support context to a customer record.",
    icon: CustomersIcon,
  },
];

export function SettingsView() {
  const [workspace, setWorkspace] = useState(INITIAL_WORKSPACE);
  const [support, setSupport] = useState(INITIAL_SUPPORT);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [savedMessage, setSavedMessage] = useState("");

  function updateWorkspace<K extends keyof WorkspaceForm>(
    key: K,
    value: WorkspaceForm[K],
  ) {
    setWorkspace((current) => ({ ...current, [key]: value }));
    setSavedMessage("");
  }

  function updateSupport<K extends keyof SupportPreferences>(
    key: K,
    value: SupportPreferences[K],
  ) {
    setSupport((current) => ({ ...current, [key]: value }));
    setSavedMessage("");
  }

  function updateNotifications<K extends keyof NotificationPreferences>(
    key: K,
    value: NotificationPreferences[K],
  ) {
    setNotifications((current) => ({ ...current, [key]: value }));
    setSavedMessage("");
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Settings"
        description="Configure the sample workspace, support defaults, and notification preferences. Everything on this page is local to the preview."
        meta={
          <>
            <CareBadge tone="neutral" dot>
              Demo settings · local state only
            </CareBadge>
            <span className="text-xs text-care-muted">
              No settings are written to the backend, stored, or applied to the
              sample data.
            </span>
          </>
        }
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-care-line bg-care-surface px-3.5 py-3">
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-care-brand" />
        <p className="text-[0.6875rem] leading-relaxed text-care-muted sm:text-xs">
          <span className="font-medium text-care-soft">Preview settings.</span>{" "}
          Changes are held in this component while the page is open. Refreshing
          returns every field to its sample default.
        </p>
      </div>

      <CareCard className="overflow-hidden">
        <SectionHeading
          title="Workspace information"
          description="How this demo support workspace is presented."
          action={<DemoTag />}
        />
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSavedMessage(
              "Demo settings saved in this browser tab only. No backend request was made.",
            );
          }}
        >
          <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
            <TextField
              id="workspace-name"
              label="Workspace name"
              value={workspace.name}
              onChange={(value) => updateWorkspace("name", value)}
            />
            <TextField
              id="workspace-slug"
              label="Workspace URL"
              value={workspace.slug}
              onChange={(value) => updateWorkspace("slug", value)}
              hint={`careloop.app/${workspace.slug || "workspace"}`}
            />
            <TextField
              id="workspace-email"
              label="Support email"
              value={workspace.email}
              onChange={(value) => updateWorkspace("email", value)}
            />
            <SelectField
              id="workspace-timezone"
              label="Time zone"
              value={workspace.timezone}
              onChange={(value) => updateWorkspace("timezone", value)}
              options={[
                { value: "Europe/London", label: "Europe/London (GMT)" },
                { value: "Europe/Berlin", label: "Europe/Berlin (CET)" },
                { value: "America/New_York", label: "America/New_York (ET)" },
                {
                  value: "Asia/Kolkata",
                  label: "Asia/Kolkata (IST)",
                },
                {
                  value: "Australia/Sydney",
                  label: "Australia/Sydney (AET)",
                },
              ]}
            />
            <div className="sm:col-span-2">
              <TextField
                id="workspace-hours"
                label="Support hours"
                value={workspace.hours}
                onChange={(value) => updateWorkspace("hours", value)}
                hint="Shown in the workspace header and used by future SLA rules."
              />
            </div>
          </div>
          <div className="flex flex-col gap-3 border-t border-care-line bg-care-surface-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-[0.6875rem] leading-relaxed text-care-muted">
              Workspace fields are demo values and do not affect any route.
            </p>
            <div className="flex items-center gap-3">
              {savedMessage && (
                <p
                  role="status"
                  className="flex items-center gap-1.5 text-[0.6875rem] font-medium text-care-green"
                >
                  <CheckCircleIcon className="h-3.5 w-3.5" />
                  {savedMessage}
                </p>
              )}
              <CareButton type="submit" variant="primary" size="md">
                Save demo settings
              </CareButton>
            </div>
          </div>
        </form>
      </CareCard>

      <div className="grid gap-4 xl:grid-cols-2">
        <CareCard className="overflow-hidden">
          <SectionHeading
            title="Support preferences"
            description="Default handling for new tickets and conversations."
            action={<DemoTag />}
          />
          <div className="space-y-4 p-4 sm:p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                id="default-priority"
                label="Default ticket priority"
                value={support.defaultPriority}
                onChange={(value) =>
                  updateSupport("defaultPriority", value as TicketPriority)
                }
                options={(
                  ["urgent", "high", "normal", "low"] as TicketPriority[]
                ).map((value) => ({
                  value,
                  label: TICKET_PRIORITY_LABELS[value],
                }))}
              />
              <SelectField
                id="response-target"
                label="First response target"
                value={support.responseTarget}
                onChange={(value) => updateSupport("responseTarget", value)}
                options={[
                  { value: "1 hour", label: "1 hour" },
                  { value: "4 hours", label: "4 hours" },
                  { value: "8 hours", label: "8 hours" },
                  { value: "1 business day", label: "1 business day" },
                ]}
              />
            </div>
            <div className="divide-y divide-care-line border-t border-care-line pt-1">
              <Toggle
                id="auto-close"
                label="Auto-close inactive conversations"
                description="Mark open conversations as resolved after 24 quiet hours."
                checked={support.autoClose}
                onChange={(value) => updateSupport("autoClose", value)}
              />
              <Toggle
                id="require-priority"
                label="Require priority on new tickets"
                description="Ask for a priority before a ticket can enter the queue."
                checked={support.requirePriority}
                onChange={(value) => updateSupport("requirePriority", value)}
              />
            </div>
          </div>
        </CareCard>

        <CareCard className="overflow-hidden">
          <SectionHeading
            title="Notification preferences"
            description="Choose which sample events would notify the team."
            action={<BellIcon className="h-4 w-4 text-care-muted" />}
          />
          <div className="divide-y divide-care-line px-4 py-4 sm:px-5">
            <Toggle
              id="notify-conversation"
              label="New conversation"
              description="Notify the support team when a customer opens a thread."
              checked={notifications.newConversation}
              onChange={(value) =>
                updateNotifications("newConversation", value)
              }
            />
            <Toggle
              id="notify-urgent"
              label="Urgent ticket raised"
              description="Send an immediate alert for urgent or high priority tickets."
              checked={notifications.urgentTicket}
              onChange={(value) => updateNotifications("urgentTicket", value)}
            />
            <Toggle
              id="notify-digest"
              label="Daily queue digest"
              description="Summarise open conversations and tickets each morning."
              checked={notifications.dailyDigest}
              onChange={(value) => updateNotifications("dailyDigest", value)}
            />
            <Toggle
              id="notify-email"
              label="Lifecycle email failures"
              description="Report bounced or undelivered sample lifecycle events."
              checked={notifications.emailFailures}
              onChange={(value) => updateNotifications("emailFailures", value)}
            />
          </div>
        </CareCard>
      </div>

      <CareCard className="overflow-hidden">
        <SectionHeading
          title="Integrations"
          description="Placeholders for tools a live workspace would connect to."
          action={<DemoTag />}
        />
        <ul className="grid gap-3 p-4 sm:grid-cols-3 sm:p-5">
          {integrations.map((integration) => {
            const Icon = integration.icon;
            return (
              <li
                key={integration.name}
                className="rounded-lg border border-care-line bg-care-surface-soft p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-care-line bg-care-surface text-care-soft">
                    <Icon className="h-4 w-4" />
                  </span>
                  <CareBadge tone="neutral">Not connected</CareBadge>
                </div>
                <p className="mt-2.5 text-sm font-medium text-care-ink">
                  {integration.name}
                </p>
                <p className="mt-1 text-[0.6875rem] leading-relaxed text-care-muted">
                  {integration.description}
                </p>
                <CareButton
                  variant="secondary"
                  size="sm"
                  disabled
                  className="mt-3 w-full"
                >
                  <PlugIcon className="h-3.5 w-3.5" />
                  Connect
                </CareButton>
              </li>
            );
          })}
        </ul>
        <div className="flex items-start gap-2.5 border-t border-care-line px-4 py-3 sm:px-5">
          <ShieldIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-care-muted" />
          <p className="text-[0.6875rem] leading-relaxed text-care-muted">
            Integration controls are intentionally disabled. No OAuth, API
            keys, network calls, or email delivery are implemented in this
            preview.
          </p>
        </div>
      </CareCard>

      <div className="flex items-start gap-2.5 rounded-xl border border-care-line bg-care-surface px-3.5 py-3">
        <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-care-muted" />
        <p className="text-[0.6875rem] leading-relaxed text-care-muted sm:text-xs">
          Email Center previews are visual only, and notification preferences
          above do not schedule or send anything.
        </p>
      </div>
    </div>
  );
}
