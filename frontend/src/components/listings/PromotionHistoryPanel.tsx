"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ApiErrorState } from "@/components/ui/ApiErrorState";
import { Badge } from "@/components/ui/Badge";
import { MediaImage } from "@/components/ui/MediaImage";
import { apiFetch } from "@/lib/api";
import { MOBILE_PAYMENT_METHODS, labelFor } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import type { ListingPromotion, PaginatedResponse } from "@/lib/types";

export function PromotionHistoryPanel({ refreshKey = 0 }: { refreshKey?: number }) {
  const [promotions, setPromotions] = useState<ListingPromotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    setLoading(true);
    try {
      const data = await apiFetch<PaginatedResponse<ListingPromotion>>("/listings/promotions/");
      setPromotions(data.results);
    } catch {
      setPromotions([]);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  if (loading) {
    return (
      <section className="rounded-2xl bg-white p-6 ring-1 ring-encre/8">
        <h2 className="font-display text-xl font-semibold">Mes boosts</h2>
        <p className="mt-3 text-sm text-encre/50">Chargement de l&apos;historique...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold">Mes boosts</h2>
        <ApiErrorState onRetry={load} message="Impossible de charger l'historique des boosts." />
      </section>
    );
  }

  if (promotions.length === 0) {
    return (
      <section className="rounded-2xl bg-or-wax/10 p-6 ring-1 ring-or-wax/30">
        <h2 className="font-display text-xl font-semibold">Mes boosts</h2>
        <p className="mt-2 text-sm text-encre/70">
          Aucun boost pour l&apos;instant. Mets une annonce en avant pour apparaître dans « Pépites du moment ».
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <h2 className="font-display text-xl font-semibold">Mes boosts</h2>
      <div className="space-y-2">
        {promotions.map((promo) => (
          <div key={promo.id} className="flex gap-3 rounded-2xl bg-white p-4 ring-1 ring-encre/8">
            <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-encre/5">
              {promo.listing_image ? (
                <MediaImage src={promo.listing_image} alt="" fill className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-xl">👗</div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/annonces/${promo.listing_id}`} className="truncate font-semibold hover:text-terracotta">
                  {promo.listing_title}
                </Link>
                <Badge variant={promo.is_active ? "premium" : "default"}>
                  {promo.is_active ? "Actif" : "Expiré"}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-encre/60">
                {formatPrice(promo.amount)} FCFA · {labelFor(MOBILE_PAYMENT_METHODS, promo.payment_method)} ·{" "}
                {formatDate(promo.created_at)}
              </p>
              <p className="mt-1 text-xs text-encre/50">
                {promo.is_active
                  ? `Visible jusqu'au ${formatDate(promo.featured_until)}`
                  : `Terminé le ${formatDate(promo.featured_until)}`}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
