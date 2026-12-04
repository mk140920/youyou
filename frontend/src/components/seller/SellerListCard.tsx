"use client";

import Link from "next/link";

import { FastResponderBadge } from "@/components/seller/FastResponderBadge";
import { SellerBadge } from "@/components/layout/Header";
import { MediaImage } from "@/components/ui/MediaImage";
import { CITIES, labelFor } from "@/lib/constants";
import type { User } from "@/lib/types";

interface SellerListCardProps {
  seller: User;
}

export function SellerListCard({ seller }: SellerListCardProps) {
  const rating = Number(seller.rating_avg);
  const hasRating = seller.rating_count > 0 && !Number.isNaN(rating);

  return (
    <Link
      href={`/vendeur/${seller.username}`}
      className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-encre/8 transition hover:ring-terracotta/30"
    >
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-terracotta/10">
        {seller.avatar ? (
          <MediaImage src={seller.avatar} alt={seller.display_name} fill className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-2xl">🛍️</div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <SellerBadge user={seller} />
          {seller.is_fast_responder && <FastResponderBadge active />}
        </div>
        <p className="mt-1 text-sm text-encre/60">
          @{seller.username} · {labelFor(CITIES, seller.city)}
        </p>
        {(seller.sales_count > 0 || hasRating) && (
          <p className="mt-1 text-xs font-medium text-encre/70">
            {seller.sales_count > 0 && `${seller.sales_count} vente${seller.sales_count > 1 ? "s" : ""}`}
            {seller.sales_count > 0 && hasRating && " · "}
            {hasRating && `★ ${rating.toFixed(1)} (${seller.rating_count})`}
          </p>
        )}
        {seller.bio && <p className="mt-1 truncate text-sm text-encre/70">{seller.bio}</p>}
      </div>
    </Link>
  );
}
