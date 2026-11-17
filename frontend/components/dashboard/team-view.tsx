"use client";

import { useState, type FormEvent } from "react";

import { useDemoData } from "@/components/dashboard/demo-data-provider";
import { PageHeader, Panel, StatCard } from "@/components/dashboard/dashboard-ui";
import {
  Calendar,
  CheckCircle,
  ListChecks,
  Mail,
  Shield,
  Users,
} from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, SelectInput, TextInput } from "@/components/ui/form-field";
import { pluralize } from "@/lib/utils";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const roles = [
  {
    name: "Admin",
    description:
      "Manages billing, workspace settings, members, and every project.",
  },
  {
    name: "Member",
    description:
      "Creates projects and tasks, invites members and guests, and edits work they can see.",
  },
  {
    name: "Guest",
    description:
      "Sees only the projects they are invited to. Cannot browse the workspace.",
  },
];

function timezoneLabel(timezone: string) {
  return timezone.split("/").slice(-1)[0].replaceAll("_", " ");
}

export function TeamView() {
  const { team, projects, tasks } = useDemoData();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Member");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const timezones = new Set(team.map((member) => member.timezone));
  const openTasks = tasks.filter((task) => task.status !== "done").length;

  function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setError("Enter the email address you want to invite.");
      setNotice("");
      return;
    }
    if (!emailPattern.test(trimmed)) {
      setError("Enter a valid email address, like teammate@company.com.");
      setNotice("");
      return;
    }

    setError("");
    setNotice(
      `Invite prepared for ${trimmed} as ${role}. This UI demo does not send email or add the person to the workspace.`,
    );
    setEmail("");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Workspace"
        title="Team"
        description="Six people across six time zones, working in the same workspace. Here is who owns what and how much is currently in flight."
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Members"
          value={team.length}
          hint="Team plan · active workspace"
          icon={<Users className="h-3.5 w-3.5" />}
        />
        <StatCard
          label="Time zones"
          value={timezones.size}
          hint="From New York to Kolkata"
          icon={<Calendar className="h-3.5 w-3.5" />}
        />
        <StatCard
          label="Active projects"
          value={projects.filter((project) => project.status === "active").length}
          hint={`${pluralize(projects.length, "project")} in total`}
          icon={<ListChecks className="h-3.5 w-3.5" />}
        />
        <StatCard
          label="Open tasks"
          value={openTasks}
          hint="Across the whole workspace"
          icon={<Shield className="h-3.5 w-3.5" />}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-ink">Members</h2>
              <p className="mt-1 text-xs text-ink-muted">
                Sorted by workspace role. Everyone can see all five projects.
              </p>
            </div>
            <p className="text-[0.6875rem] text-ink-muted">
              {pluralize(team.length, "seat")} in use
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {team.map((member) => {
              const assigned = tasks.filter(
                (task) => task.assigneeId === member.id,
              );
              const open = assigned.filter(
                (task) => task.status !== "done",
              ).length;
              const memberProjects = projects.filter((project) =>
                project.memberIds.includes(member.id),
              );

              return (
                <article
                  key={member.id}
                  className="flex flex-col rounded-2xl border border-line bg-paper-raised p-5 shadow-card"
                >
                  <div className="flex items-start gap-3">
                    <Avatar member={member} size="md" />
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-ink">
                        {member.name}
                      </h3>
                      <p className="text-xs text-ink-muted">{member.role}</p>
                    </div>
                  </div>

                  <dl className="mt-4 space-y-2 border-t border-line pt-4 text-xs">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-muted">Open tasks</dt>
                      <dd className="font-medium tabular-nums text-ink">
                        {open}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-muted">Projects</dt>
                      <dd className="font-medium tabular-nums text-ink">
                        {memberProjects.length}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-muted">Time zone</dt>
                      <dd
                        className="font-medium text-ink"
                        title={member.timezone}
                      >
                        {timezoneLabel(member.timezone)}
                      </dd>
                    </div>
                  </dl>

                  <a
                    href={`mailto:${member.email}`}
                    className="mt-4 flex items-center gap-1.5 truncate border-t border-line pt-3 text-[0.6875rem] text-ink-soft transition-colors hover:text-ink"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{member.email}</span>
                  </a>
                </article>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <Panel
            title="Invite a teammate"
            description="Seats are billed per active member. Guests are free on Team and above."
          >
            <form onSubmit={handleInvite} noValidate className="space-y-4">
              <Field id="invite-email" label="Work email" error={error}>
                <TextInput
                  id="invite-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="teammate@northwind.studio"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  invalid={Boolean(error)}
                  aria-describedby={error ? "invite-email-error" : undefined}
                />
              </Field>

              <Field id="invite-role" label="Role">
                <SelectInput
                  id="invite-role"
                  name="role"
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                >
                  <option value="Member">Member</option>
                  <option value="Admin">Admin</option>
                  <option value="Guest">Guest</option>
                </SelectInput>
              </Field>

              <Button type="submit" className="w-full">
                Send invite
              </Button>
            </form>

            {notice && (
              <p
                role="status"
                className="mt-4 flex items-start gap-2 rounded-lg bg-moss-soft px-3 py-2.5 text-xs leading-relaxed text-moss"
              >
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {notice}
              </p>
            )}

            <p className="mt-4 text-[0.6875rem] leading-relaxed text-ink-muted">
              Demo mode: this validates the address and shows a confirmation,
              but does not send an email or create a new member.
            </p>
          </Panel>

          <Panel
            title="Roles in Flowbase"
            description="Three roles, deliberately simple."
          >
            <ul className="space-y-4">
              {roles.map((item) => (
                <li key={item.name}>
                  <p className="text-xs font-semibold text-ink">{item.name}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-line pt-4 text-[0.6875rem] leading-relaxed text-ink-muted">
              Need SSO, SCIM, or custom permissions? Those controls are part of
              the Scale plan.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
