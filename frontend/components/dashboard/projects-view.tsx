"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { useDemoData } from "@/components/dashboard/demo-data-provider";
import { PageHeader } from "@/components/dashboard/dashboard-ui";
import {
  ArrowUpRight,
  Calendar,
  Folder,
} from "@/components/icons";
import { AvatarStack } from "@/components/ui/avatar";
import { ProjectStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressBar } from "@/components/ui/progress-bar";
import { SearchInput } from "@/components/ui/search-input";
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_ORDER,
  projectProgress,
} from "@/lib/demo-data";
import type { AvatarTone, ProjectStatus } from "@/lib/types";
import { cn, formatDate, pluralize } from "@/lib/utils";

type StatusFilter = ProjectStatus | "all";

const projectTones: Record<AvatarTone, string> = {
  clay: "bg-accent-soft text-accent-strong",
  moss: "bg-moss-soft text-moss",
  azure: "bg-azure-soft text-azure",
  amber: "bg-amber-soft text-amber",
  plum: "bg-[#eadff0] text-[#5d3a6e]",
  slate: "bg-[#e5e7e4] text-[#3f4c47]",
};

const progressTones: Record<AvatarTone, "moss" | "accent" | "azure" | "amber" | "ink"> =
  {
    clay: "accent",
    moss: "moss",
    azure: "azure",
    amber: "amber",
    plum: "ink",
    slate: "ink",
  };

const filters: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All" },
  ...PROJECT_STATUS_ORDER.map((status) => ({
    value: status as StatusFilter,
    label: PROJECT_STATUS_LABELS[status],
  })),
];

export function ProjectsView() {
  const { projects, tasks, team } = useDemoData();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const counts = useMemo(() => {
    const base: Record<StatusFilter, number> = {
      all: projects.length,
      active: 0,
      planning: 0,
      paused: 0,
      completed: 0,
    };
    projects.forEach((project) => {
      base[project.status] += 1;
    });
    return base;
  }, [projects]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesStatus = status === "all" || project.status === status;
      const matchesQuery =
        !needle ||
        project.name.toLowerCase().includes(needle) ||
        project.description.toLowerCase().includes(needle);
      return matchesStatus && matchesQuery;
    });
  }, [projects, query, status]);

  const memberById = new Map(team.map((member) => [member.id, member]));

  function clearFilters() {
    setQuery("");
    setStatus("all");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Workspace"
        title="Projects"
        description="Five projects, six teammates, and one shared view of what is shipping. Filter by status or search across names and descriptions."
      />

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-line bg-paper-raised p-3 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search projects"
          label="Search projects"
          className="sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-1.5">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStatus(filter.value)}
              aria-pressed={status === filter.value}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                status === filter.value
                  ? "border-ink bg-ink text-paper"
                  : "border-line-strong bg-paper-raised text-ink-soft hover:border-ink/30 hover:text-ink",
              )}
            >
              {filter.label}
              <span
                className={cn(
                  "text-[0.625rem] tabular-nums",
                  status === filter.value ? "text-paper/60" : "text-ink-muted",
                )}
              >
                {counts[filter.value]}
              </span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-xs text-ink-muted" role="status">
        Showing {filtered.length} of {pluralize(projects.length, "project")}
        {status !== "all" ? ` · ${PROJECT_STATUS_LABELS[status]}` : ""}
        {query.trim() ? ` · matching “${query.trim()}”` : ""}
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          className="mt-4"
          icon={<Folder className="h-5 w-5" />}
          title="No projects match those filters"
          description="Try a different search term or switch back to all statuses. Projects are never removed by filtering."
          action={
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {filtered.map((project) => {
            const members = project.memberIds
              .map((id) => memberById.get(id))
              .filter((member) => member !== undefined);
            const projectTasks = tasks.filter(
              (task) => task.projectId === project.id,
            );
            const openCount = projectTasks.filter(
              (task) => task.status !== "done",
            ).length;
            const progress = projectProgress(tasks, project.id);

            return (
              <article
                key={project.id}
                className="flex flex-col rounded-2xl border border-line bg-paper-raised p-5 shadow-card transition-colors hover:border-line-strong sm:p-6"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      projectTones[project.tone],
                    )}
                  >
                    <Folder className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-semibold text-ink">
                      {project.name}
                    </h2>
                    <div className="mt-1.5">
                      <ProjectStatusBadge status={project.status} />
                    </div>
                  </div>
                </div>

                <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-soft">
                  {project.description}
                </p>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-muted">Progress</span>
                    <span className="font-medium tabular-nums text-ink">
                      {progress}%
                    </span>
                  </div>
                  <ProgressBar
                    value={progress}
                    tone={progressTones[project.tone]}
                    className="mt-2"
                  />
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <AvatarStack members={members} max={3} size="sm" />
                  <p className="flex items-center gap-1.5 text-xs text-ink-muted">
                    <Calendar className="h-3.5 w-3.5" />
                    Due {formatDate(project.dueDate)}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 text-xs">
                  <p className="text-ink-muted">
                    <span className="font-medium text-ink">{openCount}</span>{" "}
                    open · {pluralize(projectTasks.length, "task")}
                  </p>
                  <Link
                    href="/dashboard/tasks"
                    className="inline-flex items-center gap-1 font-medium text-ink-soft underline decoration-line-strong underline-offset-4 hover:text-ink"
                  >
                    Open tasks
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
