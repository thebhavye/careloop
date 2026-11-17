"use client";

import { useCallback, useEffect, useState } from "react";

import { careloopApi, type CareloopAdminData } from "@/lib/careloop/api";

export function useAdminData() {
  const [data, setData] = useState<CareloopAdminData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [requestId, setRequestId] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setRequestId((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    careloopApi
      .getAdminData(controller.signal)
      .then((result) => {
        setData(result);
        setLoading(false);
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        setError(reason instanceof Error ? reason.message : "Unable to load Careloop data.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [requestId]);

  return { data, error, loading, retry };
}
