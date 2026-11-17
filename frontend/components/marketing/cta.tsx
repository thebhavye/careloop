import { ArrowRight } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function CallToAction() {
  return (
    <section className="pb-20 sm:pb-24">
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-center text-paper sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full border border-white/10"
          />
          <p className="text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-accent">
            Start this week
          </p>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-4xl leading-[1.05] tracking-[-0.01em] sm:text-5xl">
            Give your team a quieter way to ship.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-paper/65 sm:text-base">
            Create a workspace, invite two people, and run one real week. No
            card, no implementation project, and no thirty-slide rollout deck.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href="/signup" variant="accent" size="lg">
              Create your workspace
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/dashboard" variant="inverse" size="lg">
              Explore the demo
            </ButtonLink>
          </div>
          <p className="mt-6 text-xs text-paper/45">
            Free for up to 5 teammates · Cancel any time
          </p>
        </div>
      </Container>
    </section>
  );
}
