"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface SellerListingPriceFiltersProps {
  minPrice: string;
  maxPrice: string;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  onReset: () => void;
}

export function SellerListingPriceFilters({
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  onReset,
}: SellerListingPriceFiltersProps) {
  const hasFilters = Boolean(minPrice || maxPrice);

  return (
    <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
      <Input
        label="Prix min (FCFA)"
        type="number"
        min={0}
        placeholder="2000"
        value={minPrice}
        onChange={(e) => onMinPriceChange(e.target.value)}
      />
      <Input
        label="Prix max (FCFA)"
        type="number"
        min={0}
        placeholder="50000"
        value={maxPrice}
        onChange={(e) => onMaxPriceChange(e.target.value)}
      />
      <div className="flex items-end">
        <Button variant="ghost" fullWidth onClick={onReset} disabled={!hasFilters}>
          Effacer prix
        </Button>
      </div>
    </div>
  );
}
