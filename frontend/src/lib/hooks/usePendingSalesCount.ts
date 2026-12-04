"use client";

import { useCallback, useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { subscribePendingSalesRefresh } from "@/lib/pending-sales-events";

interface PendingSalesResponse {
  count: number;
  results: unknown[];
}

export function usePendingSalesCount() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  const load = useCallback(async () => {
    if (!user) {
      setCount(0);
      return;
    }
    try {
      const data = await apiFetch<PendingSalesResponse>("/payments/pending-sales/");
      setCount(data.count);
    } catch {
      setCount(0);
    }
  }, [user]);

  useEffect(() => {
    load();
    const unsubscribe = subscribePendingSalesRefresh(load);
    const interval = setInterval(load, 30000);

    function onFocus() {
      load();
    }
    window.addEventListener("focus", onFocus);

    return () => {
      unsubscribe();
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  return count;
}
