"use client";

import Link from "next/link";

import { useDemoData } from "@/components/dashboard/demo-data-provider";
import {
  PageHeader,
  Panel,
  SectionLabel,
  StatCard,
} from "@/components/dashboard/dashboard-ui";
import { TaskStatusSelect } from "@/components/dashboard/task-status-select";
import { ArrowUpRight, Calendar, ChartUp, Folder, ListChecks } from "@/components/icons";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { ProjectStatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ACTIVITIES, projectProgress } from "@/lib/demo-data";
import {
  daysFromToday,
  dueLabel,
  formatDate,
  pluralize,
} from "@/lib/utils";

const progressTones: Record<string, "moss" | "accent" | "azure" | "amber" | "ink"> =
  {
    clay: "accent",
    moss: "moss",
    azure: "azure",
    amber: "amber",
    plum: "ink",
    slate: "ink",
  };

export function OverviewView() {
  const { tasks, projects, team } = useDemoData();

  const openTasks = tasks.filter((task) => task.status !== "done");
  const inReview = tasks.filter((task) => task.status === "in_review");
  const completed = tasks.filter((task) => task.status === "done");
  const dueSoon = openTasks.filter((task) => {
    const difference = daysFromToday(task.dueDate);
    return difference >= 0 && difference <= 7;
  });
  const activeProjects = projects.filter(
    (project) => project.status === "active",
  );
  const planningProjects = projects.filter(
    (project) => project.status === "planning",
  );

  const upNext = openTasks
    .filter((task) => daysFromToday(task.dueDate) <= 14)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 6);

  const memberById = new Map(team.map((member) => [member.id, member]));
  const projectById = new Map(
    projects.map((project) => [project.id, project]),
  );

  const completion = tasks.length
    ? Math.round((completed.length / tasks.length) * 100)
    : 0;

  return (
    <div>
      <PageHeader
        eyebrow="Monday, November 16"
        title="Good morning, Maya."
        description="Here is what is moving across Northwind Studio this week — two launches in flight, one campaign in planning, and a portal migration on hold."
        actions={
          <ButtonLink href="/dashboard/tasks" size="sm">
            Open tasks
            <ArrowUpRight className="h-3.5 w-3.5" />
          </ButtonLink>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active projects"
          value={activeProjects.length}
          hint={`${pluralize(planningProjects.length, "project")} still in planning`}
          icon={<Folder className="h-3.5 w-3.5" />}
        />
        <StatCard
          label="Open tasks"
          value={openTasks.length}
          hint={`${pluralize(dueSoon.length, "task")} due in the next 7 days`}
          icon={<ListChecks className="h-3.5 w-3.5" />}
        />
        <StatCard
          label="In review"
          value={inReview.length}
          hint="Waiting on a second pair of eyes"
          icon={<Calendar className="h-3.5 w-3.5" />}
        />
        <StatCard
          label="Completed"
          value={completed.length}
          hint={`${completion}% of all demo tasks closed`}
          icon={<ChartUp className="h-3.5 w-3.5" />}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Panel
            title="Up next"
            description="Open tasks due in the next two weeks, soonest first."
            action={
              <Link
                href="/dashboard/tasks"
                className="text-xs font-medium text-ink-soft underline decoration-line-strong underline-offset-4 hover:text-ink"
              >
                View all tasks
              </Link>
            }
            bodyClassName="p-0"
          >
            {upNext.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-ink-muted">
                Nothing is due in the next two weeks. A rare and beautiful
                thing.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {upNext.map((task) => {
                  const project = projectById.get(task.projectId);
                  const assignee = memberById.get(task.assigneeId);
                  const overdue = daysFromToday(task.dueDate) < 0;

                  return (
                    <li
                      key={task.id}
                      className="flex flex-wrap items-center gap-3 px-5 py-3.5 sm:px-6"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">
                          {task.title}
                        </p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
                          <span>{project?.name ?? "Unknown project"}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              overdue ? "font-medium text-accent-strong" : ""
                            }
                          >
                            {dueLabel(task.dueDate)}
                          </span>
                        </p>
                      </div>
                      {assignee && <Avatar member={assignee} size="sm" />}
                      <TaskStatusSelect
                        taskId={task.id}
                        status={task.status}
                        title={task.title}
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <Panel
            title="Project momentum"
            description="Progress is based on each project's current board."
            action={
              <Link
                href="/dashboard/projects"
                className="text-xs font-medium text-ink-soft underline decoration-line-strong underline-offset-4 hover:text-ink"
              >
                All projects
              </Link>
            }
          >
            <ul className="space-y-5">
              {projects.slice(0, 4).map((project) => {
                const members = project.memberIds
                  .map((id) => memberById.get(id))
                  .filter((member) => member !== undefined);
                const progress = projectProgress(tasks, project.id);

                return (
                  <li key={project.id}>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-ink">
                        {project.name}
                      </p>
                      <ProjectStatusBadge status={project.status} />
                      <span className="ml-auto text-xs tabular-nums text-ink-muted">
                        {progress}%
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <ProgressBar
                        value={progress}
                        tone={progressTones[project.tone] ?? "moss"}
                        className="flex-1"
                      />
                      <AvatarStack members={members} max={3} size="xs" />
                    </div>
                    <p className="mt-1.5 text-[0.6875rem] text-ink-muted">
                      Due {formatDate(project.dueDate)}
                    </p>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Workspace pulse">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-display text-4xl leading-none text-ink">
                {completion}%
              </p>
              <p className="text-xs text-ink-muted">
                {completed.length} of {tasks.length} tasks complete
              </p>
            </div>
            <ProgressBar value={completion} tone="moss" className="mt-3" />

            <dl className="mt-5 grid grid-cols-2 gap-3">
              {[
                { label: "To do", value: tasks.filter((task) => task.status === "todo").length },
                { label: "In progress", value: tasks.filter((task) => task.status === "in_progress").length },
                { label: "In review", value: inReview.length },
                { label: "Done", value: completed.length },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-xl border border-line bg-paper px-3 py-2.5"
                >
                  <dt className="text-[0.625rem] uppercase tracking-[0.1em] text-ink-muted">
                    {row.label}
                  </dt>
                  <dd className="mt-1 text-lg font-semibold tabular-nums text-ink">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 border-t border-line pt-4">
              <SectionLabel>Team</SectionLabel>
              <div className="mt-2.5 flex items-center justify-between gap-3">
                <AvatarStack members={team} max={4} size="sm" />
                <p className="text-xs text-ink-muted">
                  {pluralize(team.length, "teammate")}
                </p>
              </div>
            </div>
          </Panel>

          <Panel title="Recent activity" bodyClassName="p-5 sm:p-6">
            <ol className="space-y-4">
              {ACTIVITIES.map((activity) => {
                const member = memberById.get(activity.memberId);

                return (
                  <li key={activity.id} className="flex gap-3">
                    {member ? (
                      <Avatar member={member} size="xs" />
                    ) : (
                      <span className="h-6 w-6 rounded-full bg-line" />
                    )}
                    <div className="min-w-0 text-xs leading-relaxed">
                      <p className="text-ink-soft">
                        <span className="font-medium text-ink">
                          {member?.name ?? "Someone"}
                        </span>{" "}
                        {activity.action}{" "}
                        <span className="font-medium text-ink">
                          {activity.target}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[0.6875rem] text-ink-muted">
                        {activity.time}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Panel>
        </div>
      </div>
    </div>
  );
}
