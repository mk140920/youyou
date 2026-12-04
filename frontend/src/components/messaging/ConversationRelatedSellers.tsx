"use client";

import { useEffect, useState } from "react";

import { SellerListCard } from "@/components/seller/SellerListCard";
import { apiFetch } from "@/lib/api";
import type { PaginatedResponse, User } from "@/lib/types";

interface ConversationRelatedSellersProps {
  excludeUsername: string;
}

export function ConversationRelatedSellers({ excludeUsername }: ConversationRelatedSellersProps) {
  const [sellers, setSellers] = useState<User[]>([]);

  useEffect(() => {
    apiFetch<PaginatedResponse<User>>("/users/search/?featured=1&verified=1")
      .then((data) => setSellers(data.results.filter((s) => s.username !== excludeUsername).slice(0, 3)))
      .catch(() => setSellers([]));
  }, [excludeUsername]);

  if (sellers.length === 0) return null;

  return (
    <section className="mx-auto mt-6 max-w-2xl space-y-3 rounded-2xl bg-white p-4 ring-1 ring-encre/8">
      <h2 className="font-display text-sm font-semibold">Autres friperies vérifiées</h2>
      <div className="space-y-2">
        {sellers.map((seller) => (
          <SellerListCard key={seller.id} seller={seller} />
        ))}
      </div>
    </section>
  );
}
