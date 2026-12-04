"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/Button";
import { loginPath } from "@/lib/auth-redirect";
import { useAuth } from "@/lib/auth";
import type { Listing } from "@/lib/types";

interface ListingStickyActionsProps {
  listing: Listing;
  onContact: () => void;
  contacting?: boolean;
  hasPendingPurchase?: boolean;
}

export function ListingStickyActions({
  listing,
  onContact,
  contacting = false,
  hasPendingPurchase = false,
}: ListingStickyActionsProps) {
  const { user } = useAuth();
  const router = useRouter();

  function goToCheckout() {
    if (!user) {
      router.push(loginPath(`/acheter/${listing.id}`));
      return;
    }
    router.push(`/acheter/${listing.id}`);
  }

  return (
    <div className="fixed bottom-[4.25rem] left-0 right-0 z-30 border-t border-encre/10 bg-white/95 px-4 py-3 backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-lg gap-2">
        <Button variant="secondary" className="flex-1" disabled={contacting} onClick={onContact}>
          {contacting ? "..." : "Contacter"}
        </Button>
        {hasPendingPurchase ? (
          <Link href="/transactions?tab=buyer" className="flex-1">
            <Button className="w-full" variant="outline">
              Ma demande
            </Button>
          </Link>
        ) : (
          <Button className="flex-1" onClick={goToCheckout}>
            Acheter
          </Button>
        )}
      </div>
    </div>
  );
}
