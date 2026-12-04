"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { AuthGate } from "@/components/auth/AuthGate";
import { ListingGrid } from "@/components/listings/ListingGrid";
import { ApiErrorState } from "@/components/ui/ApiErrorState";
import { ListingGridSkeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/lib/api";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import type { Listing, PaginatedResponse } from "@/lib/types";

interface FavoriteItem {
  id: number;
  listing: Listing;
}

export default function FavoritesPage() {
  return (
    <AuthGate loadingLabel="Chargement de tes favoris...">
      <FavoritesContent />
    </AuthGate>
  );
}

function FavoritesContent() {
  const { user, refreshUser } = useRequireAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [nextUrl, setNextUrl] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fetchError, setFetchError] = useState(false);

  const loadFavorites = useCallback(async () => {
    setFetchError(false);
    try {
      const data = await apiFetch<PaginatedResponse<FavoriteItem>>("/listings/favorites/");
      setListings(data.results.map((f) => ({ ...f.listing, is_favorited: true })));
      setNextUrl(data.next);
    } catch {
      setListings([]);
      setNextUrl(null);
      setFetchError(true);
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    setFetching(true);
    loadFavorites();
  }, [user, loadFavorites]);

  useEffect(() => {
    if (!user) return;

    function refresh() {
      loadFavorites();
      refreshUser();
    }

    function onVisibilityChange() {
      if (document.visibilityState === "visible") refresh();
    }

    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [user, loadFavorites, refreshUser]);

  const loadMore = useCallback(async () => {
    if (!nextUrl || loadingMore) return;
    setLoadingMore(true);
    try {
      const path = nextUrl.replace(/^https?:\/\/[^/]+/, "").replace("/api/v1", "");
      const data = await apiFetch<PaginatedResponse<FavoriteItem>>(path);
      setListings((prev) => [...prev, ...data.results.map((f) => ({ ...f.listing, is_favorited: true }))]);
      setNextUrl(data.next);
    } finally {
      setLoadingMore(false);
    }
  }, [nextUrl, loadingMore]);

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-bold">Mes favoris ❤️</h1>
      <p className="text-sm text-encre/60">Les pépites que tu as gardées de côté.</p>

      {fetching ? (
        <ListingGridSkeleton count={4} />
      ) : fetchError ? (
        <ApiErrorState onRetry={() => { setFetching(true); loadFavorites(); }} />
      ) : listings.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-encre/8">
          <p className="text-encre/60">Pas encore de favoris.</p>
          <Link href="/" className="mt-3 inline-block text-sm font-semibold text-terracotta hover:underline">
            Explorer le feed →
          </Link>
        </div>
      ) : (
        <>
          <ListingGrid
            listings={listings}
            onFavoriteToggle={(id, favorited) => {
              if (!favorited) {
                setListings((prev) => prev.filter((listing) => listing.id !== id));
              }
            }}
          />
          {nextUrl && (
            <div className="flex justify-center pt-2">
              <Button variant="outline" onClick={loadMore} disabled={loadingMore}>
                {loadingMore ? "Chargement..." : "Voir plus de favoris"}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
