"use client";

import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import { FastResponderBadge } from "@/components/seller/FastResponderBadge";
import { formatResponseTime, isFastResponder } from "@/lib/seller-stats";
import type { SellerStats } from "@/lib/types";

interface SellerTrustSnippetProps {
  username: string;
}

export function SellerTrustSnippet({ username }: SellerTrustSnippetProps) {
  const [stats, setStats] = useState<SellerStats | null>(null);

  useEffect(() => {
    apiFetch<SellerStats>(`/users/profiles/${username}/stats/`)
      .then(setStats)
      .catch(() => setStats(null));
  }, [username]);

  if (!stats) return null;

  const rating =
    stats.rating_count > 0 ? `${stats.rating_avg}/5 · ${stats.rating_count} avis` : "Nouveau vendeur";
  const response = formatResponseTime(stats.avg_response_minutes);

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-encre/60">
      <FastResponderBadge avgResponseMinutes={stats.avg_response_minutes} />
      <span className="rounded-full bg-ivoire px-2.5 py-1 font-semibold">⭐ {rating}</span>
      <span className="rounded-full bg-ivoire px-2.5 py-1 font-semibold">
        👗 {stats.active_listings} active{stats.active_listings !== 1 ? "s" : ""}
      </span>
      {stats.avg_response_minutes != null && !isFastResponder(stats.avg_response_minutes) && (
        <span className="rounded-full bg-ivoire px-2.5 py-1 font-semibold">⚡ Répond en {response}</span>
      )}
      {stats.sales_count > 0 && (
        <span className="rounded-full bg-ivoire px-2.5 py-1 font-semibold">
          🛍️ {stats.sales_count} vente{stats.sales_count !== 1 ? "s" : ""}
        </span>
      )}
    </div>
  );
}
