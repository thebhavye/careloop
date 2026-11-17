import type { ComponentType, SVGProps } from "react";

import {
  ChartUp,
  Columns,
  Search,
  Shield,
  Users,
  Workflow,
} from "@/components/icons";
import { Container } from "@/components/ui/container";

type Feature = {
  title: string;
  description: string;
  detail: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  toneClass: string;
};

const features: Feature[] = [
  {
    title: "A board for every kind of work",
    description:
      "Product launches, client projects, and the messy in-between each get a home. Start from a template or an empty board and shape the statuses to match how your team actually works.",
    detail: "Board, list, and timeline views",
    icon: Columns,
    toneClass: "bg-accent-soft text-accent-strong",
  },
  {
    title: "Ownership you can see from space",
    description:
      "Every task has one assignee and one due date. No orphaned work, no silent blockers, and no opening five tabs to work out who is waiting on what.",
    detail: "Clear owners on every task",
    icon: Users,
    toneClass: "bg-moss-soft text-moss",
  },
  {
    title: "Workflows that match reality",
    description:
      "Rename statuses, add a review step, or park work in a planning column. Flowbase keeps the history so you can see how a project really moved, not just where it ended up.",
    detail: "Custom statuses and stages",
    icon: Workflow,
    toneClass: "bg-azure-soft text-azure",
  },
  {
    title: "Search that remembers",
    description:
      "Filter by project, person, priority, or due date. Find the task from six weeks ago in two keystrokes, then send the link instead of explaining it in Slack.",
    detail: "Filters across every project",
    icon: Search,
    toneClass: "bg-amber-soft text-amber",
  },
  {
    title: "Weekly progress, already written",
    description:
      "Every Friday, Flowbase rolls the week's completed work, open risks, and next priorities into a summary you can edit and share. The status meeting becomes optional.",
    detail: "Friday summaries on Team and above",
    icon: ChartUp,
    toneClass: "bg-accent-soft text-accent-strong",
  },
  {
    title: "Guests without the sprawl",
    description:
      "Bring a client into a single project without exposing the rest of your workspace. Guests see the work they are part of and nothing else.",
    detail: "Guest access on Team and above",
    icon: Shield,
    toneClass: "bg-moss-soft text-moss",
  },
];

export function Features() {
  return (
    <section id="product" className="border-t border-line py-20 sm:py-24">
      <Container>
        <div className="max-w-2xl">
          <p className="text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-ink-muted">
            What you get
          </p>
          <h2 className="mt-3 font-display text-4xl leading-tight tracking-[-0.01em] text-ink sm:text-5xl">
            Less chasing. More finishing.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft">
            Flowbase is built for the unglamorous part of shipping: keeping the
            plan honest, the owners obvious, and the handoffs short.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="group rounded-2xl border border-line bg-paper-raised p-6 transition-colors hover:border-line-strong"
              >
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${feature.toneClass}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-base font-semibold text-ink">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {feature.description}
                </p>
                <p className="mt-4 border-t border-line pt-3 text-[0.6875rem] font-medium uppercase tracking-[0.1em] text-ink-muted">
                  {feature.detail}
                </p>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
