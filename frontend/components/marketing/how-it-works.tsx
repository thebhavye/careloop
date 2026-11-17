import { ArrowRight } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

const steps = [
  {
    number: "01",
    title: "Bring the team in",
    description:
      "Create a workspace, invite teammates by email, and set your working hours. Most teams are set up before the coffee goes cold.",
    footnote: "About 60 seconds",
  },
  {
    number: "02",
    title: "Start with real work",
    description:
      "Pick a template for your first project or start from an empty board. Add tasks with owners and dates, or import the list you already keep in a spreadsheet.",
    footnote: "Templates or CSV import",
  },
  {
    number: "03",
    title: "Run the week from one place",
    description:
      "The team updates statuses as work moves. Review the week together, then send Friday's summary without rebuilding it from memory.",
    footnote: "Summary writes itself",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-ink py-20 text-paper sm:py-24">
      <Container>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-accent">
              How it works
            </p>
            <h2 className="mt-3 font-display text-4xl leading-tight tracking-[-0.01em] sm:text-5xl">
              From empty workspace
              <br className="hidden sm:block" /> to a working week.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-paper/60">
            No implementation project, no certification, and no twelve-step
            onboarding call. You can run one real week before deciding anything.
          </p>
        </div>

        <div className="mt-12 grid gap-8 border-t border-white/10 pt-10 md:grid-cols-3 md:gap-6">
          {steps.map((step) => (
            <div key={step.number} className="flex flex-col">
              <span className="font-display text-4xl leading-none text-accent">
                {step.number}
              </span>
              <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-paper/65">
                {step.description}
              </p>
              <p className="mt-5 inline-flex w-fit rounded-full border border-white/15 px-3 py-1 text-[0.6875rem] text-paper/70">
                {step.footnote}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <ButtonLink href="/signup" variant="accent">
            Try it with your team
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
          <a
            href="#pricing"
            className="text-sm text-paper/70 underline decoration-white/30 underline-offset-4 transition-colors hover:text-paper"
          >
            Compare plans
          </a>
        </div>
      </Container>
    </section>
  );
}
