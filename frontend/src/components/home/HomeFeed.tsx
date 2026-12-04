"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { ActiveFilterChips } from "@/components/listings/ActiveFilterChips";
import { HomeQuickActions } from "@/components/home/HomeQuickActions";
import { ListingFilters } from "@/components/listings/ListingFilters";
import { QuickSizeFilters } from "@/components/listings/QuickSizeFilters";
import { ListingGrid } from "@/components/listings/ListingGrid";
import { ListingCard } from "@/components/listings/ListingCard";
import { ApiErrorState } from "@/components/ui/ApiErrorState";
import { ListingGridSkeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/lib/api";
import type { Listing, PaginatedResponse } from "@/lib/types";

export function HomeFeed() {
  const params = useSearchParams();
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [nextUrl, setNextUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refetching, setRefetching] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const hasLoadedOnce = useRef(false);

  const queryString = params.toString();
  const hasFilters = queryString.length > 0;
  const sellerFilter = params.get("seller");

  useEffect(() => {
    if (!hasLoadedOnce.current) {
      setLoading(true);
    } else {
      setRefetching(true);
    }
    setFetchError(false);
    apiFetch<PaginatedResponse<Listing>>(`/listings/${queryString ? `?${queryString}` : ""}`)
      .then((data) => {
        setListings(data.results);
        setTotalCount(data.count);
        setNextUrl(data.next);
      })
      .catch(() => {
        setListings([]);
        setTotalCount(0);
        setNextUrl(null);
        setFetchError(true);
      })
      .finally(() => {
        setLoading(false);
        setRefetching(false);
        hasLoadedOnce.current = true;
      });
  }, [queryString]);

  const retryFeed = useCallback(() => {
    setLoading(true);
    setFetchError(false);
    apiFetch<PaginatedResponse<Listing>>(`/listings/${queryString ? `?${queryString}` : ""}`)
      .then((data) => {
        setListings(data.results);
        setTotalCount(data.count);
        setNextUrl(data.next);
      })
      .catch(() => {
        setListings([]);
        setTotalCount(0);
        setNextUrl(null);
        setFetchError(true);
      })
      .finally(() => setLoading(false));
  }, [queryString]);

  const loadMore = useCallback(async () => {
    if (!nextUrl || loadingMore) return;
    setLoadingMore(true);
    try {
      const path = nextUrl.replace(/^https?:\/\/[^/]+/, "").replace("/api/v1", "");
      const data = await apiFetch<PaginatedResponse<Listing>>(path);
      setListings((prev) => [...prev, ...data.results]);
      setNextUrl(data.next);
    } finally {
      setLoadingMore(false);
    }
  }, [nextUrl, loadingMore]);

  const featuredListings = !hasFilters ? listings.filter((l) => l.is_featured) : [];
  const regularListings = !hasFilters ? listings.filter((l) => !l.is_featured) : listings;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-terracotta to-[#8a3309] p-6 text-white md:p-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-white/80">Marketplace seconde main</p>
        <h1 className="font-display mt-2 text-3xl font-bold leading-tight md:text-4xl">
          Fouille. Trouve. Brille.
        </h1>
        <p className="mt-3 max-w-xl text-sm text-white/90 md:text-base">
          Le yougou-yougou digital — des pièces uniques à Abidjan, en confiance, avec Mobile Money ou remise en main propre.
        </p>
      </section>

      {!hasFilters && <HomeQuickActions />}

      <ListingFilters />

      <QuickSizeFilters />

      {sellerFilter && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-vert-wax/10 px-4 py-3 text-sm text-vert-wax">
          <span>
            Vitrine de <strong>@{sellerFilter}</strong>
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`/vendeur/${sellerFilter}`} className="font-semibold underline-offset-2 hover:underline">
              Voir le profil →
            </Link>
            <Link href="/" className="font-semibold underline-offset-2 hover:underline">
              Voir tout le feed
            </Link>
          </div>
        </div>
      )}

      <ActiveFilterChips />

      {!loading && (
        <p className="text-sm text-encre/60">
          {refetching ? "Recherche en cours..." : null}
          {!refetching && (
            <>
              {totalCount} annonce{totalCount !== 1 ? "s" : ""}
              {hasFilters ? " trouvée(s)" : " disponible(s)"}
            </>
          )}
        </p>
      )}

      {loading && listings.length === 0 ? (
        <ListingGridSkeleton />
      ) : fetchError ? (
        <ApiErrorState onRetry={retryFeed} />
      ) : listings.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-encre/8">
          <p className="text-4xl">🔍</p>
          <h2 className="mt-3 font-display text-lg font-bold">Aucune pépite trouvée</h2>
          <p className="mt-2 text-sm text-encre/60">
            {hasFilters
              ? "Essaie d'élargir tes filtres ou change ta recherche."
              : "Reviens bientôt — de nouvelles annonces arrivent sur YOUGOU."}
          </p>
          {hasFilters && (
            <Button variant="secondary" className="mt-4" onClick={() => router.push("/")}>
              Effacer les filtres
            </Button>
          )}
        </div>
      ) : (
        <div className={refetching ? "opacity-60 transition-opacity" : ""}>
          <>
            {!hasFilters && featuredListings.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold">⭐ Pépites du moment</h2>
                  <span className="text-xs font-semibold text-or-wax">Mises en avant</span>
                </div>
                <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 snap-x snap-mandatory">
                  {featuredListings.map((listing) => (
                    <div key={listing.id} className="w-[42vw] shrink-0 snap-start sm:w-52 md:w-56">
                      <ListingCard listing={listing} showStatus={false} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {regularListings.length > 0 && (
              <>
                {!hasFilters && featuredListings.length > 0 && (
                  <h2 className="font-display text-lg font-bold">Tout le yougou</h2>
                )}
                <ListingGrid listings={regularListings} showStatus={false} />
              </>
            )}

            {nextUrl && (
              <div className="flex justify-center pt-2">
                <Button variant="outline" onClick={loadMore} disabled={loadingMore}>
                  {loadingMore ? "Chargement..." : "Voir plus d'annonces"}
                </Button>
              </div>
            )}
          </>
        </div>
      )}
    </div>
  );
}
