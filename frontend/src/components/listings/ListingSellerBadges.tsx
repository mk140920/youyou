import { Badge } from "@/components/ui/Badge";
import type { User } from "@/lib/types";

interface ListingSellerBadgesProps {
  seller: Pick<User, "is_verified_seller" | "is_fast_responder">;
}

export function ListingSellerBadges({ seller }: ListingSellerBadgesProps) {
  if (!seller.is_verified_seller && !seller.is_fast_responder) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-1">
      {seller.is_verified_seller && (
        <Badge variant="verified" className="px-2 py-0.5 text-[10px]">
          ✓ Vérifié
        </Badge>
      )}
      {seller.is_fast_responder && (
        <Badge variant="verified" className="px-2 py-0.5 text-[10px]">
          ⚡ Répond vite
        </Badge>
      )}
    </div>
  );
}
