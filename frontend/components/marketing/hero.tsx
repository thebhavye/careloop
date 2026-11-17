import { ArrowRight, Check } from "@/components/icons";
import { DashboardPreview } from "@/components/marketing/dashboard-preview";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

const assurances = ["Free for 5 teammates", "14-day Team trial", "No card required"];

const teams = ["Northwind", "Halcyon", "Fieldnote", "Bramble", "Arcline"];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-24 hidden h-96 w-96 rounded-full border border-line/70 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-44 top-64 hidden h-72 w-72 rounded-full border border-line/60 lg:block"
      />

      <Container className="pt-14 sm:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-paper-raised px-3.5 py-1.5 text-xs font-medium text-ink-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Workflow management for product teams
          </span>

          <h1 className="mt-6 font-display text-[clamp(2.75rem,7vw,5.1rem)] leading-[0.98] tracking-[-0.02em] text-ink">
            Every project, task,
            <br className="hidden sm:block" /> and handoff in one{" "}
            <em className="text-accent">calm</em> place.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Flowbase gives product, design, and engineering one shared view of
            the work. Boards that match how you ship, owners you can actually
            find, and a Friday summary that writes itself.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href="/signup" size="lg">
              Start free
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/dashboard" variant="secondary" size="lg">
              Explore the demo
            </ButtonLink>
          </div>

          <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-ink-muted">
            {assurances.map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-moss" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-14 sm:mt-16">
          <div className="mb-3 flex items-end justify-between gap-4 px-1">
            <p className="text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-ink-muted">
              Inside a Flowbase workspace
            </p>
            <p className="hidden text-xs text-ink-muted sm:block">
              Sample data from Northwind Studio
            </p>
          </div>
          <DashboardPreview />
        </div>

        <div className="mt-12 flex flex-col items-center gap-3 border-t border-line py-8 sm:flex-row sm:justify-between">
          <p className="text-[0.6875rem] uppercase tracking-[0.14em] text-ink-muted">
            Teams run their week in Flowbase
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-ink-soft">
            {teams.map((team) => (
              <span key={team}>{team}</span>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
