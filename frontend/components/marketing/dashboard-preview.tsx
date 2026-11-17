import { PROJECTS, TEAM } from "@/lib/demo-data";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { TASKS_SAMPLE } from "@/components/marketing/preview-data";

const columns = [
  { id: "todo", label: "To do", tone: "neutral" as const },
  { id: "in_progress", label: "In progress", tone: "azure" as const },
  { id: "in_review", label: "In review", tone: "amber" as const },
];

export function DashboardPreview() {
  const members = TEAM.slice(0, 3);

  return (
    <div className="relative">
      <div className="overflow-hidden rounded-2xl border border-line-strong bg-paper-raised shadow-float">
        <div className="flex items-center gap-3 border-b border-line bg-paper px-4 py-3">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          </span>
          <span className="mx-auto hidden items-center gap-1.5 rounded-md border border-line bg-paper-raised px-3 py-1 text-[0.6875rem] text-ink-muted sm:flex">
            northwind.flowbase.app/projects/website-refresh
          </span>
          <Badge tone="neutral" className="ml-auto sm:ml-0">
            Demo data
          </Badge>
        </div>

        <div className="grid sm:grid-cols-[180px_1fr]">
          <div className="hidden flex-col bg-ink p-4 text-paper sm:flex">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-paper text-[0.625rem] font-semibold text-ink">
                N
              </span>
              <span className="text-xs font-medium">Northwind Studio</span>
            </div>
            <div className="mt-6 space-y-1 text-[0.6875rem]">
              {["Overview", "Projects", "Tasks", "Team"].map((item, index) => (
                <div
                  key={item}
                  className={
                    index === 1
                      ? "flex items-center gap-2 rounded-md bg-white/10 px-2 py-1.5 font-medium text-white"
                      : "flex items-center gap-2 rounded-md px-2 py-1.5 text-paper/60"
                  }
                >
                  <span className="h-1 w-1 rounded-full bg-current" />
                  {item}
                </div>
              ))}
            </div>
            <div className="mt-auto rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
              <p className="text-[0.625rem] text-paper/50">This week</p>
              <p className="mt-1 text-xs font-medium">8 tasks closed</p>
              <ProgressBar value={62} tone="accent" className="mt-2 bg-white/15" />
            </div>
          </div>

          <div className="min-w-0 bg-paper p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-ink sm:text-base">
                    Website refresh
                  </h3>
                  <Badge tone="moss" dot>
                    Active
                  </Badge>
                </div>
                <p className="mt-1 text-[0.6875rem] text-ink-muted">
                  24 tasks · Due Nov 28 · {PROJECTS[0].progress}% complete
                </p>
              </div>
              <div className="flex -space-x-2">
                {members.map((member) => (
                  <Avatar
                    key={member.id}
                    member={member}
                    size="xs"
                    className="ring-2 ring-paper"
                  />
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {columns.map((column) => (
                <div key={column.id} className="min-w-0">
                  <div className="flex items-center justify-between px-1">
                    <span className="flex items-center gap-1.5 text-[0.625rem] font-medium uppercase tracking-wider text-ink-muted">
                      <span
                        className={
                          column.tone === "azure"
                            ? "h-1.5 w-1.5 rounded-full bg-azure"
                            : column.tone === "amber"
                              ? "h-1.5 w-1.5 rounded-full bg-amber"
                              : "h-1.5 w-1.5 rounded-full bg-ink-muted"
                        }
                      />
                      {column.label}
                    </span>
                  </div>
                  <div className="mt-2 space-y-2">
                    {TASKS_SAMPLE.filter(
                      (task) => task.column === column.id,
                    ).map((task) => (
                      <div
                        key={task.title}
                        className="rounded-lg border border-line bg-paper-raised p-2.5 shadow-card"
                      >
                        <p className="text-[0.6875rem] font-medium leading-snug text-ink">
                          {task.title}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <Badge
                            tone={task.priority === "High" ? "accent" : "neutral"}
                            className="px-1.5 py-0.5 text-[0.5625rem]"
                          >
                            {task.priority}
                          </Badge>
                          <span className="text-[0.5625rem] text-ink-muted">
                            {task.due}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between rounded-lg border border-line bg-paper-raised px-3 py-2">
              <div>
                <p className="text-[0.625rem] font-medium text-ink">
                  Friday summary
                </p>
                <p className="text-[0.5625rem] text-ink-muted">
                  6 completed · 2 blocked · ready to send
                </p>
              </div>
              <span className="rounded-full bg-ink px-2.5 py-1 text-[0.5625rem] font-medium text-paper">
                Review
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
