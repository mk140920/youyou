"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ListingSellerBadges } from "@/components/listings/ListingSellerBadges";
import { Badge } from "@/components/ui/Badge";
import { PriceTag } from "@/components/ui/PriceTag";
import { MediaImage } from "@/components/ui/MediaImage";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { loginPath } from "@/lib/auth-redirect";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import { labelFor, CATEGORIES, CITIES, LISTING_STATUSES } from "@/lib/constants";
import type { Listing } from "@/lib/types";

interface ListingCardProps {
  listing: Listing;
  onFavoriteToggle?: (id: number, favorited: boolean) => void;
  showStatus?: boolean;
}

export function ListingCard({ listing, onFavoriteToggle, showStatus = false }: ListingCardProps) {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [favorited, setFavorited] = useState(listing.is_favorited || false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFavorited(Boolean(listing.is_favorited));
  }, [listing.id, listing.is_favorited]);

  async function toggleFavorite(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      router.push(loginPath(`/annonces/${listing.id}`));
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch<{ favorited: boolean }>(`/listings/${listing.id}/favorite/`, {
        method: "POST",
      });
      setFavorited(res.favorited);
      onFavoriteToggle?.(listing.id, res.favorited);
      await refreshUser();
    } catch (err) {
      toast(getApiErrorMessage(err, "Impossible de mettre à jour les favoris."), "error");
    } finally {
      setLoading(false);
    }
  }

  const statusMeta = LISTING_STATUSES.find((s) => s.value === listing.status);
  const isInactive = listing.status !== "active";

  return (
    <Link
      href={`/annonces/${listing.id}`}
      className={`group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-encre/8 transition hover:-translate-y-0.5 hover:shadow-md ${isInactive && showStatus ? "opacity-80" : ""}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-encre/5">
        {showStatus && statusMeta && listing.status !== "active" && (
          <span className={`absolute left-2 top-2 z-10 rounded-full px-2.5 py-1 text-[10px] font-bold text-white ${statusMeta.color}`}>
            {statusMeta.label}
          </span>
        )}
        {listing.is_featured && listing.status === "active" && (
          <span className="absolute left-2 top-2 z-10 rounded-full bg-or-wax px-2.5 py-1 text-[10px] font-bold text-encre shadow-sm">
            ⭐ Coup de cœur
          </span>
        )}
        {listing.primary_image ? (
          <MediaImage
            src={listing.primary_image}
            alt={listing.title}
            fill
            className="object-cover transition group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, 25vw"
            fallback={<div className="flex h-full items-center justify-center text-4xl">👗</div>}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl">👗</div>
        )}
        <button
          type="button"
          onClick={toggleFavorite}
          disabled={loading}
          className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg shadow-sm backdrop-blur"
          aria-label="Ajouter aux favoris"
        >
          {favorited ? "❤️" : "🤍"}
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex flex-wrap gap-1">
          <Badge variant="category">{labelFor(CATEGORIES, listing.category)}</Badge>
          <Badge>{labelFor(CITIES, listing.city)}</Badge>
        </div>
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-encre">{listing.title}</h3>
        <ListingSellerBadges seller={listing.seller} />
        <div className="mt-auto flex items-center justify-between gap-2">
          <PriceTag amount={listing.price} size="sm" />
          <span className="text-xs text-encre/50">{listing.size.toUpperCase()}</span>
        </div>
      </div>
    </Link>
  );
}
