import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { CATEGORIES, labelFor } from "@/lib/constants";
import type { Listing } from "@/lib/types";

interface SoldListingBannerProps {
  listing: Listing;
}

export function SoldListingBanner({ listing }: SoldListingBannerProps) {
  const categoryLabel = labelFor(CATEGORIES, listing.category);
  const feedHref = `/?category=${encodeURIComponent(listing.category)}${
    listing.size ? `&size=${encodeURIComponent(listing.size)}` : ""
  }`;

  return (
    <div className="rounded-2xl border border-vert-wax/20 bg-gradient-to-br from-vert-wax/10 to-vert-wax/5 p-5 text-center">
      <p className="font-display text-lg font-semibold text-vert-wax">Cette pièce a trouvé preneur ✨</p>
      <p className="mt-1 text-sm text-encre/60">
        Pas de panique — d&apos;autres {categoryLabel.toLowerCase()} t&apos;attendent sur le feed.
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Link href={feedHref}>
          <Button variant="secondary">Voir des pièces similaires</Button>
        </Link>
        <Link href={`/vendeur/${listing.seller.username}`}>
          <Button variant="outline">Boutique {listing.seller.display_name}</Button>
        </Link>
      </div>
    </div>
  );
}
