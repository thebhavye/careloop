"use client";

import { useMemo, useState, type FormEvent } from "react";

import { useDemoData } from "@/components/dashboard/demo-data-provider";
import { PageHeader, Panel } from "@/components/dashboard/dashboard-ui";
import { TaskStatusSelect } from "@/components/dashboard/task-status-select";
import {
  CheckCircle,
  Close,
  ListChecks,
  Plus,
  Search,
} from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { PriorityBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, SelectInput, TextInput } from "@/components/ui/form-field";
import { SearchInput } from "@/components/ui/search-input";
import {
  PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  TASK_STATUS_ORDER,
} from "@/lib/demo-data";
import type { TaskPriority, TaskStatus } from "@/lib/types";
import {
  cn,
  daysFromToday,
  dueLabel,
  formatDate,
  pluralize,
} from "@/lib/utils";

type StatusFilter = TaskStatus | "all";

const priorities: TaskPriority[] = ["low", "medium", "high"];

type FormErrors = {
  title?: string;
  projectId?: string;
  assigneeId?: string;
  dueDate?: string;
};

export function TasksView() {
  const { tasks, projects, team, addTask } = useDemoData();
  const [query, setQuery] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [newProjectId, setNewProjectId] = useState(
    projects.find((project) => project.status !== "completed")?.id ??
      projects[0].id,
  );
  const [newAssigneeId, setNewAssigneeId] = useState(team[0].id);
  const [newPriority, setNewPriority] = useState<TaskPriority>("medium");
  const [newDueDate, setNewDueDate] = useState("2026-11-23");
  const [errors, setErrors] = useState<FormErrors>({});
  const [notice, setNotice] = useState<{
    message: string;
    taskId: string;
  } | null>(null);

  const editableProjects = projects.filter(
    (project) => project.status !== "completed",
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesQuery = !needle || task.title.toLowerCase().includes(needle);
      const matchesProject =
        projectFilter === "all" || task.projectId === projectFilter;
      const matchesAssignee =
        assigneeFilter === "all" || task.assigneeId === assigneeFilter;
      const matchesStatus =
        statusFilter === "all" || task.status === statusFilter;

      return (
        matchesQuery && matchesProject && matchesAssignee && matchesStatus
      );
    });
  }, [tasks, query, projectFilter, assigneeFilter, statusFilter]);

  const memberById = new Map(team.map((member) => [member.id, member]));
  const projectById = new Map(
    projects.map((project) => [project.id, project]),
  );

  const filtersActive =
    query.trim() !== "" ||
    projectFilter !== "all" ||
    assigneeFilter !== "all" ||
    statusFilter !== "all";

  function clearFilters() {
    setQuery("");
    setProjectFilter("all");
    setAssigneeFilter("all");
    setStatusFilter("all");
  }

  function resetForm() {
    setTitle("");
    setNewPriority("medium");
    setNewDueDate("2026-11-23");
    setErrors({});
  }

  function handleCreateTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    if (title.trim().length < 3) {
      nextErrors.title = "Give the task a title of at least 3 characters.";
    }
    if (!newProjectId) {
      nextErrors.projectId = "Choose a project.";
    }
    if (!newAssigneeId) {
      nextErrors.assigneeId = "Choose an assignee.";
    }
    if (!newDueDate) {
      nextErrors.dueDate = "Choose a due date.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const created = addTask({
      title: title.trim(),
      projectId: newProjectId,
      assigneeId: newAssigneeId,
      priority: newPriority,
      dueDate: newDueDate,
    });
    const projectName =
      projectById.get(created.projectId)?.name ?? "the project";

    clearFilters();
    setNotice({
      message: `Added “${created.title}” to ${projectName} as a to-do.`,
      taskId: created.id,
    });
    setShowForm(false);
    resetForm();
  }

  const noticeIsCurrent =
    notice !== null && tasks.some((task) => task.id === notice.taskId);

  return (
    <div>
      <PageHeader
        eyebrow="Workspace"
        title="Tasks"
        description="Every task in Northwind Studio, across all five projects. Change a status inline, filter the list, or add a task to see the board update."
        actions={
          <Button
            variant={showForm ? "secondary" : "primary"}
            size="sm"
            onClick={() => {
              setShowForm((current) => !current);
              setErrors({});
            }}
            aria-expanded={showForm}
          >
            {showForm ? (
              <>
                <Close className="h-3.5 w-3.5" />
                Close form
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                New task
              </>
            )}
          </Button>
        }
      />

      {notice && noticeIsCurrent && (
        <div
          role="status"
          className="mt-6 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-moss/20 bg-moss-soft px-4 py-3"
        >
          <p className="flex items-start gap-2 text-xs leading-relaxed text-moss">
            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <span className="font-medium">Task added.</span> {notice.message}{" "}
              <span className="text-moss/80">
                This is demo data, so it will disappear on refresh.
              </span>
            </span>
          </p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[0.6875rem] font-medium text-moss underline decoration-moss/40 underline-offset-4 hover:text-ink"
          >
            Dismiss
          </button>
        </div>
      )}

      {showForm && (
        <Panel
          className="mt-6"
          title="New task"
          description="Added to the top of the list as a to-do, with an owner and a due date. Nothing is sent to a server."
        >
          <form onSubmit={handleCreateTask} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="task-title"
                label="Task title"
                error={errors.title}
                className="sm:col-span-2"
              >
                <TextInput
                  id="task-title"
                  name="title"
                  placeholder="e.g. Review pricing page copy"
                  value={title}
                  maxLength={140}
                  onChange={(event) => setTitle(event.target.value)}
                  invalid={Boolean(errors.title)}
                  aria-describedby={
                    errors.title ? "task-title-error" : undefined
                  }
                />
              </Field>

              <Field id="task-project" label="Project" error={errors.projectId}>
                <SelectInput
                  id="task-project"
                  name="projectId"
                  value={newProjectId}
                  onChange={(event) => setNewProjectId(event.target.value)}
                  invalid={Boolean(errors.projectId)}
                  aria-describedby={
                    errors.projectId ? "task-project-error" : undefined
                  }
                >
                  {editableProjects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </SelectInput>
              </Field>

              <Field
                id="task-assignee"
                label="Assignee"
                error={errors.assigneeId}
              >
                <SelectInput
                  id="task-assignee"
                  name="assigneeId"
                  value={newAssigneeId}
                  onChange={(event) => setNewAssigneeId(event.target.value)}
                  invalid={Boolean(errors.assigneeId)}
                  aria-describedby={
                    errors.assigneeId ? "task-assignee-error" : undefined
                  }
                >
                  {team.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} — {member.role}
                    </option>
                  ))}
                </SelectInput>
              </Field>

              <Field id="task-priority" label="Priority">
                <SelectInput
                  id="task-priority"
                  name="priority"
                  value={newPriority}
                  onChange={(event) =>
                    setNewPriority(event.target.value as TaskPriority)
                  }
                >
                  {priorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {PRIORITY_LABELS[priority]}
                    </option>
                  ))}
                </SelectInput>
              </Field>

              <Field id="task-due" label="Due date" error={errors.dueDate}>
                <TextInput
                  id="task-due"
                  name="dueDate"
                  type="date"
                  value={newDueDate}
                  onChange={(event) => setNewDueDate(event.target.value)}
                  invalid={Boolean(errors.dueDate)}
                  aria-describedby={
                    errors.dueDate ? "task-due-error" : undefined
                  }
                />
              </Field>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
              <Button
                variant="ghost"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit">
                <Plus className="h-4 w-4" />
                Add task
              </Button>
            </div>
          </form>
        </Panel>
      )}

      <div className="mt-6 grid gap-2 rounded-2xl border border-line bg-paper-raised p-3 shadow-card lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_minmax(0,0.7fr)]">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search tasks"
          label="Search tasks"
        />

        <SelectInput
          aria-label="Filter by project"
          value={projectFilter}
          onChange={(event) => setProjectFilter(event.target.value)}
          className="h-10 rounded-full py-0 text-xs"
        >
          <option value="all">All projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </SelectInput>

        <SelectInput
          aria-label="Filter by assignee"
          value={assigneeFilter}
          onChange={(event) => setAssigneeFilter(event.target.value)}
          className="h-10 rounded-full py-0 text-xs"
        >
          <option value="all">All assignees</option>
          {team.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </SelectInput>

        <SelectInput
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as StatusFilter)
          }
          className="h-10 rounded-full py-0 text-xs"
        >
          <option value="all">All statuses</option>
          {TASK_STATUS_ORDER.map((status) => (
            <option key={status} value={status}>
              {TASK_STATUS_LABELS[status]}
            </option>
          ))}
        </SelectInput>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-ink-muted" role="status">
          Showing {filtered.length} of {pluralize(tasks.length, "task")}
          {filtersActive ? " · filtered" : ""}
        </p>
        {filtersActive && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-[0.6875rem] font-medium text-ink-soft underline decoration-line-strong underline-offset-4 hover:text-ink"
          >
            Clear filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          className="mt-4"
          icon={<Search className="h-5 w-5" />}
          title="No tasks match those filters"
          description="Nothing has been deleted. Try a shorter search term, a different assignee, or reset the filters to see all tasks again."
          action={
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-paper-raised shadow-card">
          <div className="hidden grid-cols-[minmax(0,2.3fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)_auto] gap-3 border-b border-line bg-paper px-5 py-2.5 text-[0.625rem] font-medium uppercase tracking-[0.12em] text-ink-muted lg:grid">
            <span>Task</span>
            <span>Project</span>
            <span>Assignee</span>
            <span>Due</span>
            <span>Status</span>
          </div>

          <ul className="divide-y divide-line">
            {filtered.map((task) => {
              const project = projectById.get(task.projectId);
              const assignee = memberById.get(task.assigneeId);
              const overdue =
                task.status !== "done" && daysFromToday(task.dueDate) < 0;
              const dueText =
                task.status === "done"
                  ? formatDate(task.dueDate)
                  : dueLabel(task.dueDate);

              return (
                <li
                  key={task.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-4 sm:px-5 lg:grid-cols-[minmax(0,2.3fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)_auto] lg:gap-3 lg:py-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={cn(
                          "text-sm font-medium text-ink",
                          task.status === "done" && "text-ink-muted line-through",
                        )}
                      >
                        {task.title}
                      </p>
                      <PriorityBadge priority={task.priority} />
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[0.6875rem] text-ink-muted lg:hidden">
                      <span>{project?.name ?? "Unknown project"}</span>
                      <span aria-hidden="true">·</span>
                      <span className={overdue ? "text-accent-strong" : ""}>
                        {dueText}
                      </span>
                    </p>
                  </div>

                  <div className="lg:hidden">
                    <TaskStatusSelect
                      taskId={task.id}
                      status={task.status}
                      title={task.title}
                    />
                  </div>

                  <div className="hidden min-w-0 lg:block">
                    <p className="truncate text-sm text-ink-soft">
                      {project?.name ?? "Unknown project"}
                    </p>
                  </div>

                  <div className="col-span-2 flex items-center gap-2 lg:col-span-1">
                    {assignee && <Avatar member={assignee} size="xs" />}
                    <span className="text-xs text-ink-soft lg:text-sm">
                      {assignee?.name ?? "Unassigned"}
                    </span>
                  </div>

                  <div className="hidden lg:block">
                    <p
                      className={cn(
                        "text-xs",
                        overdue
                          ? "font-medium text-accent-strong"
                          : "text-ink-soft",
                      )}
                      title={formatDate(task.dueDate)}
                    >
                      {dueText}
                    </p>
                  </div>

                  <div className="hidden lg:block">
                    <TaskStatusSelect
                      taskId={task.id}
                      status={task.status}
                      title={task.title}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <p className="mt-4 flex items-start gap-2 text-[0.6875rem] leading-relaxed text-ink-muted">
        <ListChecks className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Status changes and new tasks live in local React state for this demo.
        Refresh the page or use “Reset demo data” to return to the original
        sample workspace.
      </p>
    </div>
  );
}
