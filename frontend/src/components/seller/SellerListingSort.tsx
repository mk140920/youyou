"use client";

import { Select } from "@/components/ui/Select";
import { LISTING_SORT_OPTIONS } from "@/lib/constants";

interface SellerListingSortProps {
  value: string;
  onChange: (ordering: string) => void;
}

export function SellerListingSort({ value, onChange }: SellerListingSortProps) {
  return (
    <div className="mb-4 flex justify-end">
      <div className="w-full sm:w-52">
        <Select
          label="Tri"
          options={LISTING_SORT_OPTIONS}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}
