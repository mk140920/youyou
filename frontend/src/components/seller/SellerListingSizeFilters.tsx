"use client";

import { labelFor, SIZES } from "@/lib/constants";

interface SellerListingSizeFiltersProps {
  value: string;
  onChange: (size: string) => void;
  counts: Record<string, number>;
}

export function SellerListingSizeFilters({ value, onChange, counts }: SellerListingSizeFiltersProps) {
  const sizes = Object.keys(counts).filter((key) => counts[key] > 0);

  if (sizes.length <= 1) return null;

  return (
    <div className="mb-4 flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onChange("")}
        className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
          value === "" ? "bg-encre text-white" : "bg-white text-encre/60 ring-1 ring-encre/10"
        }`}
      >
        Toutes tailles ({Object.values(counts).reduce((a, b) => a + b, 0)})
      </button>
      {sizes.map((size) => (
        <button
          key={size}
          type="button"
          onClick={() => onChange(size)}
          className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
            value === size ? "bg-encre text-white" : "bg-white text-encre/60 ring-1 ring-encre/10"
          }`}
        >
          {labelFor(SIZES, size)} ({counts[size]})
        </button>
      ))}
    </div>
  );
}
