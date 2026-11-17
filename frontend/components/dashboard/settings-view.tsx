"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { useDemoData } from "@/components/dashboard/demo-data-provider";
import { PageHeader, Panel } from "@/components/dashboard/dashboard-ui";
import { CheckCircle, Reset, Shield, Users } from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, SelectInput, TextInput } from "@/components/ui/form-field";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Toggle } from "@/components/ui/toggle";
import { pluralize } from "@/lib/utils";

const timezones = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Mexico_City",
  "Europe/London",
  "Europe/Lisbon",
  "Europe/Berlin",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Australia/Sydney",
  "UTC",
];

export function SettingsView() {
  const { team, projects, tasks, resetDemoData } = useDemoData();
  const [workspaceName, setWorkspaceName] = useState("Northwind Studio");
  const [slug, setSlug] = useState("northwind-studio");
  const [timezone, setTimezone] = useState("America/New_York");
  const [weekStart, setWeekStart] = useState("Monday");
  const [weeklySummary, setWeeklySummary] = useState(true);
  const [assignmentEmail, setAssignmentEmail] = useState(true);
  const [guestActivity, setGuestActivity] = useState(false);
  const [notice, setNotice] = useState("");
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resetNotice, setResetNotice] = useState("");
  const [billingNotice, setBillingNotice] = useState("");

  const currentMember = team[0];

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(
      `Saved “${workspaceName.trim() || "Untitled workspace"}” for this browser session. Workspace settings are not persisted in the demo.`,
    );
  }

  function handleReset() {
    resetDemoData();
    setConfirmingReset(false);
    setResetNotice(
      "All sample tasks and statuses have been restored to their original values.",
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Workspace details, notification preferences, and the demo data controls. Everything here is local to this browser tab."
      />

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Panel
            title="Workspace details"
            description="Shown in the sidebar, on invites, and on shared links."
          >
            <form onSubmit={handleSave} className="space-y-4">
              <Field
                id="workspace-name"
                label="Workspace name"
                hint="Up to 60 characters."
              >
                <TextInput
                  id="workspace-name"
                  name="workspaceName"
                  value={workspaceName}
                  maxLength={60}
                  onChange={(event) => setWorkspaceName(event.target.value)}
                />
              </Field>

              <Field
                id="workspace-slug"
                label="Workspace URL"
                hint="Use lowercase letters, numbers, and hyphens."
              >
                <div className="flex items-stretch">
                  <span className="inline-flex items-center rounded-l-xl border border-r-0 border-line-strong bg-ink/[0.04] px-3 text-xs text-ink-muted">
                    flowbase.app/
                  </span>
                  <TextInput
                    id="workspace-slug"
                    name="slug"
                    value={slug}
                    onChange={(event) => setSlug(event.target.value)}
                    className="rounded-l-none"
                  />
                </div>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="workspace-timezone" label="Default time zone">
                  <SelectInput
                    id="workspace-timezone"
                    name="timezone"
                    value={timezone}
                    onChange={(event) => setTimezone(event.target.value)}
                  >
                    {timezones.map((zone) => (
                      <option key={zone} value={zone}>
                        {zone.replaceAll("_", " ")}
                      </option>
                    ))}
                  </SelectInput>
                </Field>

                <Field id="workspace-week-start" label="Week starts on">
                  <SelectInput
                    id="workspace-week-start"
                    name="weekStart"
                    value={weekStart}
                    onChange={(event) => setWeekStart(event.target.value)}
                  >
                    <option value="Monday">Monday</option>
                    <option value="Sunday">Sunday</option>
                  </SelectInput>
                </Field>
              </div>

              {notice && (
                <p
                  role="status"
                  className="flex items-start gap-2 rounded-lg bg-moss-soft px-3 py-2.5 text-xs leading-relaxed text-moss"
                >
                  <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {notice}
                </p>
              )}

              <div className="flex justify-end border-t border-line pt-4">
                <Button type="submit">Save changes</Button>
              </div>
            </form>
          </Panel>

          <Panel
            title="Notifications"
            description="These preferences apply to your account, not the whole workspace."
          >
            <div className="divide-y divide-line">
              <Toggle
                id="notify-weekly"
                checked={weeklySummary}
                onChange={setWeeklySummary}
                label="Friday summary"
                description="Email a weekly summary of completed work, open risks, and next priorities every Friday at 4pm."
              />
              <Toggle
                id="notify-assignments"
                checked={assignmentEmail}
                onChange={setAssignmentEmail}
                label="Task assignments"
                description="Email me when a task is assigned to me or when its due date changes."
              />
              <Toggle
                id="notify-guests"
                checked={guestActivity}
                onChange={setGuestActivity}
                label="Guest activity"
                description="Email me when a guest comments on or completes a task in a shared project."
              />
            </div>
            <p className="mt-4 border-t border-line pt-4 text-[0.6875rem] leading-relaxed text-ink-muted">
              Toggles update immediately in this demo. No email is sent.
            </p>
          </Panel>

          <Panel
            className="border-accent/30"
            title="Demo data"
            description="Restore the sample workspace to its original state."
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-md">
                <p className="text-sm font-medium text-ink">Reset demo data</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Removes tasks you added and returns every status change to
                  the original sample values. This cannot be undone.
                </p>
              </div>

              {!confirmingReset ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setConfirmingReset(true)}
                >
                  <Reset className="h-3.5 w-3.5" />
                  Reset demo data
                </Button>
              ) : (
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setConfirmingReset(false)}>
                    Cancel
                  </Button>
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={handleReset}
                    autoFocus
                  >
                    Yes, reset
                  </Button>
                </div>
              )}
            </div>

            {resetNotice && (
              <p
                role="status"
                className="mt-4 flex items-start gap-2 rounded-lg bg-moss-soft px-3 py-2.5 text-xs leading-relaxed text-moss"
              >
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {resetNotice}
              </p>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Your plan">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-3xl leading-none text-ink">
                  Team
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  $14 per user / month, billed annually
                </p>
              </div>
              <Badge tone="accent">Trial</Badge>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-[0.6875rem] text-ink-muted">
                <span>7 days left in trial</span>
                <span>14-day trial</span>
              </div>
              <ProgressBar value={50} tone="accent" className="mt-2" />
            </div>

            <ul className="mt-4 space-y-2 border-t border-line pt-4 text-xs text-ink-soft">
              {[
                "Unlimited projects and guests",
                "Friday weekly summaries",
                "1-year activity history",
                "Email support within 24 hours",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-col gap-2">
              <Link
                href="/#pricing"
                className="inline-flex h-10 items-center justify-center rounded-full bg-ink px-4 text-sm font-medium text-paper transition-colors hover:bg-ink-soft"
              >
                Compare plans
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setBillingNotice(
                    "Billing is not connected in this demo. No invoice or subscription exists.",
                  )
                }
              >
                Manage billing
              </Button>
            </div>

            {billingNotice && (
              <p
                role="status"
                className="mt-3 rounded-lg bg-amber-soft px-3 py-2 text-[0.6875rem] leading-relaxed text-amber"
              >
                {billingNotice}
              </p>
            )}
          </Panel>

          <Panel title="Workspace at a glance">
            <dl className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Members</dt>
                <dd className="flex items-center gap-1.5 font-medium text-ink">
                  <Users className="h-3.5 w-3.5 text-ink-muted" />
                  {pluralize(team.length, "member")}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Projects</dt>
                <dd className="font-medium text-ink">{projects.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Tasks</dt>
                <dd className="font-medium text-ink">{tasks.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Workspace ID</dt>
                <dd className="font-mono text-[0.6875rem] text-ink-soft">
                  nw-8f2c
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
              <Avatar member={currentMember} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-ink">
                  {currentMember.name}
                </p>
                <p className="truncate text-[0.6875rem] text-ink-muted">
                  Workspace admin · demo account
                </p>
              </div>
            </div>
          </Panel>

          <div className="rounded-2xl border border-line bg-ink p-5 text-paper">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
              <Shield className="h-4 w-4" />
            </span>
            <p className="mt-3 text-sm font-semibold">Security and data</p>
            <p className="mt-1.5 text-xs leading-relaxed text-paper/60">
              This demo stores nothing. In the real product, workspace data is
              encrypted in transit, and Scale plans add SSO, SCIM, and a 3-year
              audit history.
            </p>
            <a
              href="mailto:support@flowbase.app"
              className="mt-4 inline-flex text-[0.6875rem] font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:text-paper"
            >
              Contact support
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
