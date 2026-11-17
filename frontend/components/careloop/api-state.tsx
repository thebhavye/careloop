"use client";

import { CareButton, CareCard, EmptyState } from "@/components/careloop/ui";
import { InboxIcon } from "@/components/careloop/icons";

export function ApiDataState({
  loading,
  error,
  retry,
}: {
  loading: boolean;
  error: string | null;
  retry: () => void;
}) {
  if (loading) {
    return (
      <CareCard className="animate-pulse p-8 text-center text-sm text-care-muted">
        <div role="status">Connecting to Careloop API…</div>
      </CareCard>
    );
  }
  if (error) {
    return (
      <CareCard className="border-care-red/20">
        <EmptyState
          icon={<InboxIcon className="h-4 w-4" />}
          title="Could not load Careloop data"
          description={error}
          action={<CareButton variant="secondary" onClick={retry}>Retry</CareButton>}
        />
      </CareCard>
    );
  }
  return null;
}
