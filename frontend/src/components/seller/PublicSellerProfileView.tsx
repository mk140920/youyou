"use client";

import Link from "next/link";
import { notFound, useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { ListingGrid } from "@/components/listings/ListingGrid";
import { ReviewList } from "@/components/reviews/ReviewList";
import { ContactSellerButton } from "@/components/seller/ContactSellerButton";
import { FastResponderBadge } from "@/components/seller/FastResponderBadge";
import { RelatedSellersSection } from "@/components/seller/RelatedSellersSection";
import { ShareSellerProfileButton } from "@/components/seller/ShareSellerProfileButton";
import { SellerListingFilters } from "@/components/seller/SellerListingFilters";
import { SellerListingPriceFilters } from "@/components/seller/SellerListingPriceFilters";
import { SellerListingSizeFilters } from "@/components/seller/SellerListingSizeFilters";
import { SellerListingSort } from "@/components/seller/SellerListingSort";
import { SellerStatsPanel } from "@/components/seller/SellerStatsPanel";
import { SellerBadge } from "@/components/layout/Header";
import { ApiErrorState } from "@/components/ui/ApiErrorState";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { MediaImage } from "@/components/ui/MediaImage";
import { apiFetch, ApiError } from "@/lib/api";
import { replaceUrlIfChanged } from "@/lib/replace-url-if-changed";
import { CITIES, USER_TYPES, labelFor } from "@/lib/constants";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import type { Listing, PaginatedResponse, Review, SellerStats, User } from "@/lib/types";

function buildSellerListingsQuery(values: {
  ordering: string;
  category: string;
  size: string;
  minPrice: string;
  maxPrice: string;
}) {
  const params = new URLSearchParams({ ordering: values.ordering });
  if (values.category) params.set("category", values.category);
  if (values.size) params.set("size", values.size);
  if (values.minPrice) params.set("min_price", values.minPrice);
  if (values.maxPrice) params.set("max_price", values.maxPrice);
  return params.toString();
}

export function PublicSellerProfileView() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const username = params.username as string;
  const listingsSectionRef = useRef<HTMLElement>(null);
  const [user, setUser] = useState<User | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [listingsNext, setListingsNext] = useState<string | null>(null);
  const [stats, setStats] = useState<SellerStats | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [listingsLoading, setListingsLoading] = useState(false);
  const [loadError, setLoadError] = useState<"not_found" | "network" | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState(() => searchParams.get("category") || "");
  const [sizeFilter, setSizeFilter] = useState(() => searchParams.get("size") || "");
  const [ordering, setOrdering] = useState("-created_at");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const debouncedMinPrice = useDebouncedValue(minPrice);
  const debouncedMaxPrice = useDebouncedValue(maxPrice);

  useEffect(() => {
    setCategoryFilter(searchParams.get("category") || "");
    setSizeFilter(searchParams.get("size") || "");
  }, [searchParams]);

  function syncProfileFilters(nextCategory: string, nextSize: string) {
    const qs = new URLSearchParams();
    if (nextCategory) qs.set("category", nextCategory);
    if (nextSize) qs.set("size", nextSize);
    const path = `/vendeur/${username}${qs.toString() ? `?${qs.toString()}` : ""}`;
    replaceUrlIfChanged(router, `/vendeur/${username}`, searchParams.toString(), path, { scroll: false });
  }

  function updateCategoryFilter(value: string) {
    setCategoryFilter(value);
    syncProfileFilters(value, sizeFilter);
  }

  function updateSizeFilter(value: string) {
    setSizeFilter(value);
    syncProfileFilters(categoryFilter, value);
  }

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const userData = await apiFetch<User>(`/users/profiles/${username}/`);
      setUser(userData);
      const [statsData, reviewData] = await Promise.all([
        apiFetch<SellerStats>(`/users/profiles/${username}/stats/`),
        apiFetch<Review[]>(`/reviews/seller/${username}/`),
      ]);
      setStats(statsData);
      setReviews(reviewData);
    } catch (err) {
      setUser(null);
      setStats(null);
      setReviews([]);
      setLoadError(err instanceof ApiError && err.status === 404 ? "not_found" : "network");
    } finally {
      setLoading(false);
    }
  }, [username]);

  const loadListings = useCallback(async () => {
    setListingsLoading(true);
    try {
      const query = buildSellerListingsQuery({
        ordering,
        category: categoryFilter,
        size: sizeFilter,
        minPrice: debouncedMinPrice,
        maxPrice: debouncedMaxPrice,
      });
      const listingData = await apiFetch<PaginatedResponse<Listing>>(
        `/listings/seller/${username}/?${query}`
      );
      setListings(listingData.results);
      setListingsNext(listingData.next);
    } catch {
      setListings([]);
      setListingsNext(null);
    } finally {
      setListingsLoading(false);
    }
  }, [username, ordering, categoryFilter, sizeFilter, debouncedMinPrice, debouncedMaxPrice]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    if (loading || loadError) return;
    loadListings();
  }, [loadListings, loading, loadError]);

  async function loadMoreListings() {
    if (!listingsNext || loadingMore) return;
    setLoadingMore(true);
    try {
      const path = listingsNext.replace(/^https?:\/\/[^/]+/, "").replace("/api/v1", "");
      const data = await apiFetch<PaginatedResponse<Listing>>(path);
      setListings((prev) => [...prev, ...data.results]);
      setListingsNext(data.next);
    } finally {
      setLoadingMore(false);
    }
  }

  function scrollToListings() {
    listingsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function resetPriceFilters() {
    setMinPrice("");
    setMaxPrice("");
  }

  if (loading) {
    return <div className="py-20 text-center text-encre/50">Chargement...</div>;
  }

  if (loadError === "not_found") {
    notFound();
  }

  if (loadError === "network" || !user) {
    return <ApiErrorState onRetry={loadProfile} />;
  }

  const contactListing = listings[0];
  const categoryCounts = stats?.category_breakdown || {};
  const sizeCounts = stats?.size_breakdown || {};
  const hasActiveFilters = Boolean(categoryFilter || sizeFilter || minPrice || maxPrice);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-white p-6 ring-1 ring-encre/8">
        <div className="flex items-start gap-4">
          <div className="relative h-24 w-24 overflow-hidden rounded-2xl bg-terracotta/10">
            {user.avatar ? (
              <MediaImage src={user.avatar} alt={user.display_name} fill className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-4xl">🛍️</div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <SellerBadge user={user} />
              {stats?.is_fast_responder && (
                <FastResponderBadge avgResponseMinutes={stats.avg_response_minutes} />
              )}
            </div>
            <p className="mt-1 text-sm text-encre/60">@{user.username} · {labelFor(CITIES, user.city)}</p>
            {user.bio && <p className="mt-3 max-w-lg text-sm leading-relaxed">{user.bio}</p>}
            <Badge variant="category" className="mt-3">
              {labelFor(USER_TYPES, user.user_type)}
            </Badge>
            <div className="mt-4 flex flex-wrap gap-2">
              {contactListing && (
                <>
                  <ContactSellerButton
                    listingId={contactListing.id}
                    sellerUsername={user.username}
                    returnPath={`/vendeur/${user.username}`}
                  />
                  <Link href={`/annonces/${contactListing.id}`}>
                    <Button variant="secondary">Voir les annonces</Button>
                  </Link>
                </>
              )}
              <ShareSellerProfileButton
                username={user.username}
                displayName={user.display_name}
                activeListings={stats?.active_listings}
              />
              <Link href={`/?seller=${user.username}`}>
                <Button variant="outline">Filtrer dans le feed</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {stats && (
        <SellerStatsPanel
          stats={stats}
          activeCategory={categoryFilter}
          onCategorySelect={updateCategoryFilter}
          onScrollToListings={scrollToListings}
        />
      )}

      <section ref={listingsSectionRef} id="seller-listings">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold">Annonces de {user.display_name}</h2>
          <Link
            href={`/?seller=${user.username}`}
            className="text-sm font-semibold text-terracotta hover:underline"
          >
            Voir tout dans le feed →
          </Link>
        </div>
        <SellerListingSort
          value={ordering}
          onChange={(value) => {
            setOrdering(value);
          }}
        />
        <SellerListingPriceFilters
          minPrice={minPrice}
          maxPrice={maxPrice}
          onMinPriceChange={setMinPrice}
          onMaxPriceChange={setMaxPrice}
          onReset={resetPriceFilters}
        />
        <SellerListingFilters value={categoryFilter} onChange={updateCategoryFilter} counts={categoryCounts} />
        <SellerListingSizeFilters value={sizeFilter} onChange={updateSizeFilter} counts={sizeCounts} />
        {listingsLoading ? (
          <p className="rounded-xl bg-ivoire p-6 text-center text-sm text-encre/60">Chargement des annonces...</p>
        ) : listings.length === 0 ? (
          <p className="rounded-xl bg-ivoire p-6 text-center text-sm text-encre/60">
            {hasActiveFilters
              ? "Aucune annonce ne correspond à ces filtres."
              : "Aucune annonce active pour l'instant."}
          </p>
        ) : (
          <>
            <ListingGrid listings={listings} showStatus={false} />
            {listingsNext && (
              <div className="mt-4 flex justify-center">
                <Button variant="outline" onClick={loadMoreListings} disabled={loadingMore}>
                  {loadingMore ? "Chargement..." : "Voir plus d'annonces"}
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      <section>
        <h2 className="font-display mb-4 text-xl font-semibold">Avis clients</h2>
        <ReviewList reviews={reviews} />
      </section>

      <RelatedSellersSection excludeUsername={user.username} />
    </div>
  );
}
