"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { CheckCircle } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/form-field";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = {
  name?: string;
  email?: string;
  password?: string;
  confirm?: string;
  terms?: string;
};

export function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);

  function validate(): Errors {
    const next: Errors = {};
    if (name.trim().length < 2) {
      next.name = "Enter your full name.";
    }
    if (!email.trim()) {
      next.email = "Enter your work email.";
    } else if (!emailPattern.test(email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (password.length < 8) {
      next.password = "Use at least 8 characters.";
    }
    if (!confirm) {
      next.confirm = "Confirm your password.";
    } else if (confirm !== password) {
      next.confirm = "Passwords do not match.";
    }
    if (!terms) {
      next.terms = "Confirm that you understand this is a demo.";
    }
    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setSubmitted(true);
    }
  }

  if (submitted) {
    return (
      <div>
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-moss-soft text-moss">
          <CheckCircle className="h-6 w-6" />
        </span>
        <h1 className="mt-6 font-display text-4xl leading-tight text-ink">
          That&apos;s everything we need.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Sign-up is not connected in this demo, so no workspace was created and
          nothing was stored. The sample Northwind Studio workspace is ready if
          you want to see Flowbase running with realistic team data.
        </p>

        <div className="mt-7 flex flex-col gap-2.5">
          <ButtonLink href="/dashboard" size="lg">
            Explore the demo workspace
          </ButtonLink>
          <Button variant="ghost" onClick={() => setSubmitted(false)}>
            Back to the form
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-4xl leading-tight text-ink">
        Start a workspace.
      </h1>
      <p className="mt-2 text-sm text-ink-soft">
        A 14-day Team trial, no card required. Invite your team after this step.
      </p>

      <p className="mt-6 rounded-xl border border-line bg-paper-raised px-4 py-3 text-xs leading-relaxed text-ink-muted">
        <span className="font-medium text-ink-soft">Demo mode.</span> This form
        validates but does not create an account. Explore the sample workspace
        instead.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <Field id="signup-name" label="Full name" error={errors.name}>
          <TextInput
            id="signup-name"
            name="name"
            autoComplete="name"
            placeholder="Maya Chen"
            value={name}
            onChange={(event) => setName(event.target.value)}
            invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "signup-name-error" : undefined}
          />
        </Field>

        <Field id="signup-email" label="Work email" error={errors.email}>
          <TextInput
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="maya@northwind.studio"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "signup-email-error" : undefined}
          />
        </Field>

        <Field
          id="signup-company"
          label="Company"
          hint="Optional. You can change this later in workspace settings."
        >
          <TextInput
            id="signup-company"
            name="company"
            autoComplete="organization"
            placeholder="Northwind Studio"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          />
        </Field>

        <Field
          id="signup-password"
          label="Password"
          hint="At least 8 characters."
          error={errors.password}
        >
          <TextInput
            id="signup-password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "signup-password-error" : "signup-password-hint"
            }
          />
        </Field>

        <Field
          id="signup-confirm"
          label="Confirm password"
          error={errors.confirm}
        >
          <TextInput
            id="signup-confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat your password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            invalid={Boolean(errors.confirm)}
            aria-describedby={
              errors.confirm ? "signup-confirm-error" : undefined
            }
          />
        </Field>

        <div className="pt-1">
          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-soft">
            <input
              type="checkbox"
              checked={terms}
              onChange={(event) => setTerms(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-line-strong accent-ink"
              aria-invalid={Boolean(errors.terms) || undefined}
            />
            I understand this is a demo workspace with sample data, not a real
            Flowbase account.
          </label>
          {errors.terms && (
            <p className="mt-1.5 text-xs text-accent-strong">{errors.terms}</p>
          )}
        </div>

        <Button type="submit" size="lg" className="w-full">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
