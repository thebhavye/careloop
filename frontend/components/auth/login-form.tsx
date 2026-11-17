"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { CheckCircle } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/form-field";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = {
  email?: string;
  password?: string;
};

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function validate(): Errors {
    const next: Errors = {};
    if (!email.trim()) {
      next.email = "Enter the email you use for Flowbase.";
    } else if (!emailPattern.test(email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (!password) {
      next.password = "Enter your password.";
    }
    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setNotice("");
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
          You&apos;re in — for the demo.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Authentication isn&apos;t connected yet, so no account was signed in.
          You can still explore the sample Northwind Studio workspace with demo
          sign-in details for{" "}
          <span className="font-medium text-ink">{email.trim()}</span>.
        </p>

        <div className="mt-7 flex flex-col gap-2.5">
          <ButtonLink href="/dashboard" size="lg">
            Open the demo workspace
          </ButtonLink>
          <Button
            variant="ghost"
            onClick={() => {
              setSubmitted(false);
              setPassword("");
            }}
          >
            Use a different email
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-4xl leading-tight text-ink">
        Welcome back.
      </h1>
      <p className="mt-2 text-sm text-ink-soft">
        Log in to pick up where your team left off.
      </p>

      <p className="mt-6 rounded-xl border border-line bg-paper-raised px-4 py-3 text-xs leading-relaxed text-ink-muted">
        <span className="font-medium text-ink-soft">Demo mode.</span> Sign-in
        is not connected. Enter any valid-looking email and any password to
        continue to the sample workspace.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <Field id="login-email" label="Work email" error={errors.email}>
          <TextInput
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="maya@northwind.studio"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
          />
        </Field>

        <Field id="login-password" label="Password" error={errors.password}>
          <TextInput
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "login-password-error" : undefined
            }
          />
        </Field>

        <div className="flex items-center justify-between gap-4 pt-1">
          <label className="flex items-center gap-2 text-xs text-ink-soft">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-4 w-4 rounded border-line-strong accent-ink"
            />
            Keep me signed in
          </label>
          <button
            type="button"
            onClick={() =>
              setNotice(
                "Password reset is not part of this UI demo. Use any password to continue.",
              )
            }
            className="text-xs font-medium text-ink-soft underline decoration-line-strong underline-offset-4 hover:text-ink"
          >
            Forgot password?
          </button>
        </div>

        {notice && (
          <p
            role="status"
            className="rounded-lg bg-amber-soft px-3 py-2 text-xs text-amber"
          >
            {notice}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full">
          Log in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        New to Flowbase?{" "}
        <Link
          href="/signup"
          className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
