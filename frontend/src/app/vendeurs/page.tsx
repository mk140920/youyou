"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

import { SellerListCard } from "@/components/seller/SellerListCard";
import { ApiErrorState } from "@/components/ui/ApiErrorState";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ProfileHeaderSkeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api";
import { replaceUrlIfChanged } from "@/lib/replace-url-if-changed";
import { CITIES, SELLER_SORT_OPTIONS } from "@/lib/constants";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import type { PaginatedResponse, User } from "@/lib/types";

function SellersSearchContent() {
  const params = useSearchParams();
  const router = useRouter();
  const initialQ = params.get("q") || "";
  const initialCity = params.get("city") || "";
  const initialOrdering = params.get("ordering") || "sales";
  const initialVerified = params.get("verified") === "1";
  const initialFastResponder = params.get("fast_responder") === "1";
  const [query, setQuery] = useState(initialQ);
  const [city, setCity] = useState(initialCity);
  const [ordering, setOrdering] = useState(initialOrdering);
  const [verifiedOnly, setVerifiedOnly] = useState(initialVerified);
  const [fastResponderOnly, setFastResponderOnly] = useState(initialFastResponder);
  const debouncedQ = useDebouncedValue(query, 350);
  const [sellers, setSellers] = useState<User[]>([]);
  const [nextUrl, setNextUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const isSearchMode = debouncedQ.length >= 2;

  const buildQueryString = useCallback(() => {
    const qs = new URLSearchParams();
    if (isSearchMode) {
      qs.set("q", debouncedQ);
    } else {
      qs.set("featured", "1");
    }
    if (city) qs.set("city", city);
    if (ordering && ordering !== "sales") qs.set("ordering", ordering);
    if (verifiedOnly) qs.set("verified", "1");
    if (fastResponderOnly) qs.set("fast_responder", "1");
    return qs.toString();
  }, [city, debouncedQ, fastResponderOnly, isSearchMode, ordering, verifiedOnly]);

  const loadSellers = useCallback(async () => {
    setFetchError(false);
    setLoading(true);
    try {
      const data = await apiFetch<PaginatedResponse<User>>(`/users/search/?${buildQueryString()}`);
      setSellers(data.results);
      setNextUrl(data.next);
    } catch {
      setSellers([]);
      setNextUrl(null);
      setFetchError(true);
    } finally {
      setLoading(false);
    }
  }, [buildQueryString]);

  useEffect(() => {
    const qs = new URLSearchParams();
    if (debouncedQ.length >= 2) qs.set("q", debouncedQ);
    if (city) qs.set("city", city);
    if (ordering && ordering !== "sales") qs.set("ordering", ordering);
    if (verifiedOnly) qs.set("verified", "1");
    if (fastResponderOnly) qs.set("fast_responder", "1");
    const path = qs.toString() ? `/vendeurs?${qs.toString()}` : "/vendeurs";
    replaceUrlIfChanged(router, "/vendeurs", params.toString(), path);
    loadSellers();
  }, [debouncedQ, city, ordering, verifiedOnly, fastResponderOnly, loadSellers, router, params]);

  async function loadMore() {
    if (!nextUrl || loadingMore) return;
    setLoadingMore(true);
    try {
      const path = nextUrl.replace(/^https?:\/\/[^/]+/, "").replace("/api/v1", "");
      const data = await apiFetch<PaginatedResponse<User>>(path);
      setSellers((prev) => [...prev, ...data.results]);
      setNextUrl(data.next);
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Trouver un vendeur</h1>
        <p className="mt-1 text-sm text-encre/60">
          Friperies, vendeurs pro et particuliers actifs sur YOUGOU.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_180px_180px]">
        <Input
          placeholder="Nom, prénom ou @username..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Rechercher un vendeur"
        />
        <Select
          label="Ville"
          options={[{ value: "", label: "Toutes les villes" }, ...CITIES]}
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <Select
          label="Tri"
          options={SELLER_SORT_OPTIONS}
          value={ordering}
          onChange={(e) => setOrdering(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap gap-4">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-encre/70">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="h-4 w-4 rounded border-encre/20 text-terracotta focus:ring-terracotta/30"
          />
          Vendeurs vérifiés uniquement ✓
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-encre/70">
          <input
            type="checkbox"
            checked={fastResponderOnly}
            onChange={(e) => setFastResponderOnly(e.target.checked)}
            className="h-4 w-4 rounded border-encre/20 text-terracotta focus:ring-terracotta/30"
          />
          Répondent vite ⚡ (&lt; 1 h)
        </label>
      </div>

      {debouncedQ.length > 0 && debouncedQ.length < 2 && (
        <p className="text-sm text-encre/50">Tape au moins 2 caractères pour lancer une recherche.</p>
      )}

      {!isSearchMode && debouncedQ.length === 0 && (
        <p className="text-sm font-medium text-encre/70">⭐ Vendeurs à la une</p>
      )}

      {loading ? (
        <div className="space-y-3">
          <ProfileHeaderSkeleton />
          <ProfileHeaderSkeleton />
        </div>
      ) : fetchError ? (
        <ApiErrorState onRetry={loadSellers} />
      ) : sellers.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-encre/8">
          <p className="text-encre/60">
            {isSearchMode
              ? `Aucun vendeur trouvé pour « ${debouncedQ} ».`
              : "Aucun vendeur pour l'instant — reviens bientôt !"}
          </p>
          {isSearchMode && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-3 text-sm font-semibold text-terracotta hover:underline"
            >
              Voir les vendeurs à la une →
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {sellers.map((seller) => (
            <SellerListCard key={seller.id} seller={seller} />
          ))}
          {nextUrl && (
            <div className="flex justify-center pt-2">
              <Button variant="outline" onClick={loadMore} disabled={loadingMore}>
                {loadingMore ? "Chargement..." : "Voir plus"}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function SellersSearchPage() {
  return (
    <Suspense fallback={<ProfileHeaderSkeleton />}>
      <SellersSearchContent />
    </Suspense>
  );
}
