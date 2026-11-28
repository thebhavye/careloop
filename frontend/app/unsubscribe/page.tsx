import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Brand } from "@/components/brand";
import { UnsubscribeForm } from "@/components/unsubscribe-form";

export const metadata: Metadata = {
  title: "Email preferences",
  robots: { index: false },
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

// Reads the link's parameters; suspended so the page shell can prerender.
async function UnsubscribeContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const customerId = Number(typeof params.c === "string" ? params.c : NaN);
  const token = typeof params.t === "string" ? params.t : "";
  if (Number.isSafeInteger(customerId) && customerId > 0 && token.length > 0) {
    return <UnsubscribeForm customerId={customerId} token={token} />;
  }
  return (
    <>
      <h1 className="font-display text-3xl text-ink">This link looks incomplete</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        Use the unsubscribe link at the bottom of any Flowbase email, or reply to that email
        and a person will sort it out for you.
      </p>
    </>
  );
}

export default function UnsubscribePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" aria-label="Flowbase home" className="mb-8 inline-block">
          <Brand />
        </Link>
        <div className="rounded-2xl border border-line bg-paper-raised p-6 shadow-card sm:p-8">
          <Suspense fallback={<p className="text-sm text-ink-muted">Loading your email preferences…</p>}>
            <UnsubscribeContent searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
