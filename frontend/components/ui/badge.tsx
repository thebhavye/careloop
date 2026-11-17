import type { ReactNode } from "react";

import {
  PROJECT_STATUS_LABELS,
  PRIORITY_LABELS,
  TASK_STATUS_LABELS,
} from "@/lib/demo-data";
import type { ProjectStatus, TaskPriority, TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "moss" | "azure" | "amber" | "accent";

const tones: Record<Tone, string> = {
  neutral: "border-line bg-ink/[0.04] text-ink-soft",
  moss: "border-transparent bg-moss-soft text-moss",
  azure: "border-transparent bg-azure-soft text-azure",
  amber: "border-transparent bg-amber-soft text-amber",
  accent: "border-transparent bg-accent-soft text-accent-strong",
};

const dotTones: Record<Tone, string> = {
  neutral: "bg-ink-muted",
  moss: "bg-moss",
  azure: "bg-azure",
  amber: "bg-amber",
  accent: "bg-accent",
};

export function Badge({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.6875rem] font-medium leading-none whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dotTones[tone])} />}
      {children}
    </span>
  );
}

const taskStatusTones: Record<TaskStatus, Tone> = {
  todo: "neutral",
  in_progress: "azure",
  in_review: "amber",
  done: "moss",
};

const projectStatusTones: Record<ProjectStatus, Tone> = {
  active: "moss",
  planning: "azure",
  paused: "amber",
  completed: "neutral",
};

const priorityTones: Record<TaskPriority, Tone> = {
  low: "neutral",
  medium: "amber",
  high: "accent",
};

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Badge tone={taskStatusTones[status]} dot>
      {TASK_STATUS_LABELS[status]}
    </Badge>
  );
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <Badge tone={projectStatusTones[status]} dot>
      {PROJECT_STATUS_LABELS[status]}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <Badge tone={priorityTones[priority]}>{PRIORITY_LABELS[priority]}</Badge>
  );
}
