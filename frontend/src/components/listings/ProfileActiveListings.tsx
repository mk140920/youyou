"use client";

import Link from "next/link";
import { useState } from "react";

import { PromoteListingPanel } from "@/components/listings/PromoteListingPanel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { MediaImage } from "@/components/ui/MediaImage";
import { PriceTag } from "@/components/ui/PriceTag";
import { labelFor, CATEGORIES, CITIES } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { Listing } from "@/lib/types";

interface ProfileActiveListingsProps {
  listings: Listing[];
  onListingUpdated: (listing: Listing) => void;
}

function isListingFeatured(listing: Listing): boolean {
  if (!listing.is_featured) return false;
  if (!listing.featured_until) return true;
  return new Date(listing.featured_until).getTime() > Date.now();
}

export function ProfileActiveListings({ listings, onListingUpdated }: ProfileActiveListingsProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  if (listings.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center ring-1 ring-encre/8">
        <p className="text-4xl">🧺</p>
        <p className="mt-3 font-display text-xl font-semibold">Aucune annonce active</p>
        <p className="mt-1 text-sm text-encre/60">Publie une pièce pour commencer à vendre.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {listings.map((listing) => {
        const featured = isListingFeatured(listing);
        const isExpanded = expandedId === listing.id;

        return (
          <article
            key={listing.id}
            className="overflow-hidden rounded-2xl bg-white ring-1 ring-encre/8"
          >
            <div className="flex gap-3 p-3 sm:gap-4 sm:p-4">
              <Link
                href={`/annonces/${listing.id}`}
                className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-encre/5 sm:h-28 sm:w-24"
              >
                {listing.primary_image ? (
                  <MediaImage src={listing.primary_image} alt={listing.title} fill className="object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-2xl">👗</div>
                )}
              </Link>

              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap gap-1">
                  <Badge variant="category">{labelFor(CATEGORIES, listing.category)}</Badge>
                  <Badge>{labelFor(CITIES, listing.city)}</Badge>
                  {featured && (
                    <Badge variant="premium">
                      ⭐ Coup de cœur
                      {listing.featured_until ? ` · ${formatDate(listing.featured_until)}` : ""}
                    </Badge>
                  )}
                </div>

                <Link href={`/annonces/${listing.id}`} className="line-clamp-2 text-sm font-semibold hover:text-terracotta">
                  {listing.title}
                </Link>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                  <PriceTag amount={listing.price} size="sm" />
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/annonces/${listing.id}/modifier`}>
                      <Button variant="ghost" className="px-3 py-2 text-xs">
                        Modifier
                      </Button>
                    </Link>
                    <Button
                      variant={featured ? "outline" : "secondary"}
                      className="px-3 py-2 text-xs"
                      onClick={() => setExpandedId(isExpanded ? null : listing.id)}
                    >
                      {isExpanded ? "Fermer" : featured ? "Prolonger" : "Booster"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {isExpanded && (
              <div className="border-t border-encre/8 p-3 sm:p-4">
                <PromoteListingPanel
                  embedded
                  listing={listing}
                  onPromoted={(updated) => {
                    onListingUpdated(updated);
                    setExpandedId(null);
                  }}
                />
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
