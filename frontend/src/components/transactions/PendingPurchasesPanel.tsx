"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { TransactionMessageLink } from "@/components/transactions/TransactionMessageLink";
import { ApiErrorState } from "@/components/ui/ApiErrorState";
import { PriceTag } from "@/components/ui/PriceTag";
import { MediaImage } from "@/components/ui/MediaImage";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import type { Transaction } from "@/lib/types";

interface PendingPurchasesResponse {
  count: number;
  results: Transaction[];
}

export function PendingPurchasesPanel() {
  const { user } = useAuth();
  const [pending, setPending] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  const load = useCallback(async () => {
    if (!user || user.user_type === "vendeur_pro") {
      setPending([]);
      setLoading(false);
      return;
    }
    setFetchError(false);
    setLoading(true);
    try {
      const data = await apiFetch<PendingPurchasesResponse>("/payments/pending-purchases/");
      setPending(data.results);
    } catch {
      setPending([]);
      setFetchError(true);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  if (!user || user.user_type === "vendeur_pro" || (!loading && pending.length === 0 && !fetchError)) {
    return null;
  }

  return (
    <section className="rounded-2xl bg-terracotta/10 p-5 ring-1 ring-terracotta/20">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold text-encre">
          Achats en attente ({pending.length})
        </h2>
        <Link href="/transactions?tab=buyer" className="text-sm font-semibold text-terracotta hover:underline">
          Mes achats →
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-encre/50">Chargement...</p>
      ) : fetchError ? (
        <ApiErrorState onRetry={load} />
      ) : (
        <div className="space-y-3">
          {pending.map((txn) => (
            <div key={txn.id} className="flex gap-3 rounded-xl bg-white p-3 ring-1 ring-encre/8">
              <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-encre/5">
                {txn.listing.primary_image ? (
                  <MediaImage src={txn.listing.primary_image} alt="" fill className="object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center">👗</div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{txn.listing.title}</p>
                <p className="text-xs text-encre/60">
                  {txn.seller.display_name} · {formatDate(txn.created_at)}
                </p>
                {txn.meeting_note && (
                  <p className="mt-1 text-xs text-encre/50">{txn.meeting_note}</p>
                )}
                <p className="mt-1 text-xs text-or-wax">
                  En attente de confirmation par le vendeur
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <PriceTag amount={txn.amount} size="sm" />
                  <TransactionMessageLink
                    listingId={txn.listing.id}
                    isBuyer
                    isSeller={false}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
