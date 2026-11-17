import { Check } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import {
  ButtonLink,
  buttonClasses,
} from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

type Plan = {
  name: string;
  price: string;
  cadence: string;
  note: string;
  description: string;
  features: string[];
  cta: string;
  href: string;
  featured?: boolean;
};

const plans: Plan[] = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    note: "No card required",
    description: "For small teams finding their rhythm.",
    features: [
      "Up to 5 members",
      "3 active projects",
      "Unlimited tasks",
      "Board and list views",
      "7-day activity history",
    ],
    cta: "Start free",
    href: "/signup",
  },
  {
    name: "Team",
    price: "$14",
    cadence: "per user / month",
    note: "Billed annually · $17 monthly",
    description: "For teams shipping together every week.",
    features: [
      "Everything in Free",
      "Unlimited projects",
      "Guests on any project",
      "Timeline view",
      "Friday weekly summaries",
      "1-year activity history",
      "Email support within 24 hours",
    ],
    cta: "Start 14-day trial",
    href: "/signup",
    featured: true,
  },
  {
    name: "Scale",
    price: "$32",
    cadence: "per user / month",
    note: "Billed annually · $39 monthly",
    description: "For organizations with process to protect.",
    features: [
      "Everything in Team",
      "SSO and SCIM provisioning",
      "Advanced permissions",
      "Audit log and 3-year history",
      "Priority support within 4 hours",
      "99.9% uptime SLA",
    ],
    cta: "Talk to sales",
    href: "mailto:sales@flowbase.app",
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="border-t border-line py-20 sm:py-24">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-ink-muted">
            Pricing
          </p>
          <h2 className="mt-3 font-display text-4xl leading-tight tracking-[-0.01em] text-ink sm:text-5xl">
            Start small. Grow when it sticks.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft">
            Every plan includes unlimited tasks and the same core Flowbase.
            You pay for team size, history, and the controls that larger
            organizations need.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={cn(
                "flex flex-col rounded-2xl border p-6 sm:p-7",
                plan.featured
                  ? "border-ink bg-ink text-paper shadow-float"
                  : "border-line bg-paper-raised",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <h3
                  className={cn(
                    "text-sm font-semibold uppercase tracking-[0.12em]",
                    plan.featured ? "text-paper/70" : "text-ink-muted",
                  )}
                >
                  {plan.name}
                </h3>
                {plan.featured && (
                  <Badge tone="accent" className="bg-accent text-white">
                    Most popular
                  </Badge>
                )}
              </div>

              <div className="mt-4 flex items-end gap-1.5">
                <span className="font-display text-5xl leading-none">
                  {plan.price}
                </span>
                <span
                  className={cn(
                    "pb-1 text-xs",
                    plan.featured ? "text-paper/60" : "text-ink-muted",
                  )}
                >
                  {plan.cadence}
                </span>
              </div>
              <p
                className={cn(
                  "mt-2 text-xs",
                  plan.featured ? "text-paper/50" : "text-ink-muted",
                )}
              >
                {plan.note}
              </p>

              <p
                className={cn(
                  "mt-5 border-t pt-5 text-sm",
                  plan.featured
                    ? "border-white/10 text-paper/75"
                    : "border-line text-ink-soft",
                )}
              >
                {plan.description}
              </p>

              <ul className="mt-5 space-y-2.5 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2.5">
                    <Check
                      className={cn(
                        "mt-0.5 h-4 w-4 shrink-0",
                        plan.featured ? "text-accent" : "text-moss",
                      )}
                    />
                    <span
                      className={
                        plan.featured ? "text-paper/80" : "text-ink-soft"
                      }
                    >
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 pt-1">
                {plan.href.startsWith("mailto:") ? (
                  <a
                    href={plan.href}
                    className={buttonClasses(
                      "primary",
                      "md",
                      "w-full",
                    )}
                  >
                    {plan.cta}
                  </a>
                ) : (
                  <ButtonLink
                    href={plan.href}
                    variant={plan.featured ? "accent" : "primary"}
                    className="w-full"
                  >
                    {plan.cta}
                  </ButtonLink>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-5 rounded-2xl border border-line bg-paper-raised p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-ink">Enterprise</h3>
            <p className="mt-1 max-w-xl text-sm text-ink-soft">
              Annual invoicing, custom terms, a guided rollout, and a security
              review before you commit. We will scope it with your team.
            </p>
          </div>
          <a
            href="mailto:sales@flowbase.app"
            className="shrink-0 text-sm font-medium text-accent-strong underline decoration-accent/40 underline-offset-4 hover:text-accent"
          >
            Talk to sales
          </a>
        </div>

        <p className="mt-5 text-center text-xs text-ink-muted">
          Prices in USD, excluding taxes. Annual billing saves about two months
          compared with monthly. Change or cancel your plan at any time.
        </p>
      </Container>
    </section>
  );
}
