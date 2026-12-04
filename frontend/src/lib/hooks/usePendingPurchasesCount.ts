"use client";

import { useCallback, useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { subscribePendingPurchasesRefresh } from "@/lib/pending-purchases-events";

interface PendingPurchasesResponse {
  count: number;
  results: unknown[];
}

export function usePendingPurchasesCount() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  const load = useCallback(async () => {
    if (!user) {
      setCount(0);
      return;
    }
    try {
      const data = await apiFetch<PendingPurchasesResponse>("/payments/pending-purchases/");
      setCount(data.count);
    } catch {
      setCount(0);
    }
  }, [user]);

  useEffect(() => {
    load();
    const unsubscribe = subscribePendingPurchasesRefresh(load);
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
