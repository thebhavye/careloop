"use client";

import { useState } from "react";

type State = "idle" | "working" | "unsubscribed" | "resubscribed" | "error";

async function update(path: "unsubscribe" | "resubscribe", customerId: number, token: string) {
  const response = await fetch(`/careloop-api/api/v1/emails/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ customer_id: customerId, token }),
  });
  if (!response.ok) throw new Error(String(response.status));
}

export function UnsubscribeForm({ customerId, token }: { customerId: number; token: string }) {
  const [state, setState] = useState<State>("idle");

  async function run(path: "unsubscribe" | "resubscribe") {
    setState("working");
    try {
      await update(path, customerId, token);
      setState(path === "unsubscribe" ? "unsubscribed" : "resubscribed");
    } catch {
      setState("error");
    }
  }

  if (state === "unsubscribed") {
    return (
      <div role="status">
        <h1 className="font-display text-3xl text-ink">Done. No more tips or nudges.</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          You&apos;ll still get emails you need to run your account, like a cancellation
          confirmation. Nothing else.
        </p>
        <button
          type="button"
          onClick={() => void run("resubscribe")}
          className="mt-6 text-sm font-semibold text-moss underline underline-offset-2 hover:text-ink"
        >
          That was a mistake, keep me subscribed
        </button>
      </div>
    );
  }

  if (state === "resubscribed") {
    return (
      <div role="status">
        <h1 className="font-display text-3xl text-ink">You&apos;re back on the list.</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          We&apos;ll keep emails rare and useful. You can unsubscribe from any of them.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Unsubscribe from Flowbase tips?</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        This stops onboarding tips, check-ins when you&apos;ve been away, and feature
        announcements. Emails about your account itself will still arrive.
      </p>
      {state === "error" && (
        <p className="mt-4 rounded-xl border border-amber/20 bg-amber-soft/60 px-3 py-2.5 text-xs text-amber" role="alert">
          That didn&apos;t work. The link may be out of date. Reply to any Flowbase email and a
          person will unsubscribe you.
        </p>
      )}
      <button
        type="button"
        onClick={() => void run("unsubscribe")}
        disabled={state === "working"}
        className="mt-6 flex h-11 w-full items-center justify-center rounded-xl bg-ink text-sm font-semibold text-paper transition-colors hover:bg-moss disabled:opacity-50"
      >
        {state === "working" ? "Unsubscribing…" : "Unsubscribe"}
      </button>
    </div>
  );
}
