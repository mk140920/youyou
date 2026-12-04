"use client";

import { useEffect, useState } from "react";

import { SellerListCard } from "@/components/seller/SellerListCard";
import { apiFetch } from "@/lib/api";
import type { PaginatedResponse, User } from "@/lib/types";

interface RelatedSellersSectionProps {
  excludeUsername: string;
}

export function RelatedSellersSection({ excludeUsername }: RelatedSellersSectionProps) {
  const [sellers, setSellers] = useState<User[]>([]);

  useEffect(() => {
    apiFetch<PaginatedResponse<User>>("/users/search/?featured=1")
      .then((data) => setSellers(data.results.filter((s) => s.username !== excludeUsername).slice(0, 4)))
      .catch(() => setSellers([]));
  }, [excludeUsername]);

  if (sellers.length === 0) return null;

  return (
    <section className="space-y-4 border-t border-encre/10 pt-8">
      <h2 className="font-display text-xl font-semibold">Autres friperies à découvrir</h2>
      <div className="space-y-3">
        {sellers.map((seller) => (
          <SellerListCard key={seller.id} seller={seller} />
        ))}
      </div>
    </section>
  );
}
