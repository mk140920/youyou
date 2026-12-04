"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { ListingGrid } from "@/components/listings/ListingGrid";
import { ListingGridSkeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api";
import type { Listing, PaginatedResponse } from "@/lib/types";

interface ListingDiscoverySectionProps {
  listing: Listing;
}

export function ListingDiscoverySection({ listing }: ListingDiscoverySectionProps) {
  const [similar, setSimilar] = useState<Listing[]>([]);
  const [fromSeller, setFromSeller] = useState<Listing[]>([]);
  const [loadingSimilar, setLoadingSimilar] = useState(true);
  const [loadingSeller, setLoadingSeller] = useState(true);

  useEffect(() => {
    setLoadingSimilar(true);
    apiFetch<Listing[]>(`/listings/${listing.id}/similar/`)
      .then(setSimilar)
      .catch(() => setSimilar([]))
      .finally(() => setLoadingSimilar(false));
  }, [listing.id]);

  useEffect(() => {
    setLoadingSeller(true);
    apiFetch<PaginatedResponse<Listing>>(`/listings/?seller=${listing.seller.username}`)
      .then((data) => {
        setFromSeller(data.results.filter((item) => item.id !== listing.id).slice(0, 4));
      })
      .catch(() => setFromSeller([]))
      .finally(() => setLoadingSeller(false));
  }, [listing.id, listing.seller.username]);

  const similarDeduped = useMemo(() => {
    const sellerIds = new Set(fromSeller.map((item) => item.id));
    return similar.filter((item) => !sellerIds.has(item.id));
  }, [similar, fromSeller]);

  const feedFilterHref = `/?category=${encodeURIComponent(listing.category)}&size=${encodeURIComponent(listing.size)}`;
  const loading = loadingSimilar || loadingSeller;

  if (!loading && similarDeduped.length === 0 && fromSeller.length === 0) {
    return null;
  }

  return (
    <div className="space-y-8 border-t border-encre/10 pt-8">
      {loadingSeller ? (
        <ListingGridSkeleton count={4} />
      ) : fromSeller.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold">
              Plus de {listing.seller.display_name}
            </h2>
            <Link
              href={`/vendeur/${listing.seller.username}`}
              className="text-sm font-semibold text-terracotta hover:underline"
            >
              Voir la boutique →
            </Link>
          </div>
          <ListingGrid listings={fromSeller} showStatus={false} />
        </section>
      ) : null}

      {loadingSimilar ? (
        <ListingGridSkeleton count={4} />
      ) : similarDeduped.length > 0 ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold">Tu pourrais aussi aimer</h2>
            <Link href={feedFilterHref} className="text-sm font-semibold text-terracotta hover:underline">
              Voir plus →
            </Link>
          </div>
          <p className="text-xs text-encre/50">
            Même catégorie — taille {listing.size.toUpperCase()} prioritaire
          </p>
          <ListingGrid listings={similarDeduped} showStatus={false} />
        </section>
      ) : null}
    </div>
  );
}
