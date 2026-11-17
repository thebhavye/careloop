"use client";

import { ChevronDown } from "@/components/icons";
import { useDemoData } from "@/components/dashboard/demo-data-provider";
import { TASK_STATUS_LABELS, TASK_STATUS_ORDER } from "@/lib/demo-data";
import type { TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const dotStyles: Record<TaskStatus, string> = {
  todo: "bg-ink-muted",
  in_progress: "bg-azure",
  in_review: "bg-amber",
  done: "bg-moss",
};

export function TaskStatusSelect({
  taskId,
  status,
  title,
}: {
  taskId: string;
  status: TaskStatus;
  title: string;
}) {
  const { updateTaskStatus } = useDemoData();

  return (
    <span className="relative inline-flex items-center">
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-2.5 h-1.5 w-1.5 rounded-full",
          dotStyles[status],
        )}
      />
      <select
        value={status}
        onChange={(event) =>
          updateTaskStatus(taskId, event.target.value as TaskStatus)
        }
        aria-label={`Status for ${title}`}
        className="h-8 appearance-none rounded-full border border-line bg-paper-raised pl-5 pr-7 text-[0.6875rem] font-medium text-ink-soft transition-colors hover:border-line-strong focus-visible:border-accent/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/25"
      >
        {TASK_STATUS_ORDER.map((option) => (
          <option key={option} value={option}>
            {TASK_STATUS_LABELS[option]}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-1.5 h-3 w-3 text-ink-muted" />
    </span>
  );
}
