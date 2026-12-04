"use client";

import { ListingCard } from "@/components/listings/ListingCard";
import type { Listing } from "@/lib/types";

export function ListingGrid({
  listings,
  showStatus = true,
  onFavoriteToggle,
}: {
  listings: Listing[];
  showStatus?: boolean;
  onFavoriteToggle?: (id: number, favorited: boolean) => void;
}) {
  if (listings.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center ring-1 ring-encre/8">
        <p className="text-4xl">🧺</p>
        <p className="mt-3 font-display text-xl font-semibold">Rien trouvé pour l&apos;instant</p>
        <p className="mt-1 text-sm text-encre/60">
          Essaie d&apos;autres filtres ou reviens plus tard — le yougou-yougou ne dort jamais.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {listings.map((listing) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          showStatus={showStatus}
          onFavoriteToggle={onFavoriteToggle}
        />
      ))}
    </div>
  );
}
