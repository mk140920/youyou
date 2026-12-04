"use client";

import { labelFor, CATEGORIES } from "@/lib/constants";

interface SellerListingFiltersProps {
  value: string;
  onChange: (category: string) => void;
  counts: Record<string, number>;
}

export function SellerListingFilters({ value, onChange, counts }: SellerListingFiltersProps) {
  const categories = Object.keys(counts).filter((key) => counts[key] > 0);

  if (categories.length <= 1) return null;

  return (
    <div className="mb-4 flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onChange("")}
        className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
          value === "" ? "bg-encre text-white" : "bg-white text-encre/60 ring-1 ring-encre/10"
        }`}
      >
        Tout ({Object.values(counts).reduce((a, b) => a + b, 0)})
      </button>
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          onClick={() => onChange(category)}
          className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
            value === category ? "bg-encre text-white" : "bg-white text-encre/60 ring-1 ring-encre/10"
          }`}
        >
          {labelFor(CATEGORIES, category)} ({counts[category]})
        </button>
      ))}
    </div>
  );
}
