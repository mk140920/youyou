"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { CATEGORIES, CITIES, SIZES, labelFor } from "@/lib/constants";
import { replaceUrlIfChanged } from "@/lib/replace-url-if-changed";

const DELIVERY_CHIP_LABELS: Record<string, string> = {
  in_app: "Mobile Money / Wave",
  in_person: "Remise en main propre",
};

const FILTER_KEYS = ["category", "city", "size", "delivery_mode", "min_price", "max_price", "q", "ordering"] as const;

export function ActiveFilterChips() {
  const params = useSearchParams();
  const router = useRouter();

  const chips: { key: string; label: string }[] = [];

  const category = params.get("category");
  const city = params.get("city");
  const size = params.get("size");
  const deliveryMode = params.get("delivery_mode");
  const minPrice = params.get("min_price");
  const maxPrice = params.get("max_price");
  const q = params.get("q");
  const ordering = params.get("ordering");
  const seller = params.get("seller");

  if (seller) chips.push({ key: "seller", label: `@${seller}` });
  if (category) chips.push({ key: "category", label: labelFor(CATEGORIES, category) });
  if (city) chips.push({ key: "city", label: labelFor(CITIES, city) });
  if (size) chips.push({ key: "size", label: `Taille ${labelFor(SIZES, size)}` });
  if (deliveryMode) chips.push({ key: "delivery_mode", label: DELIVERY_CHIP_LABELS[deliveryMode] || deliveryMode });
  if (minPrice) chips.push({ key: "min_price", label: `Min ${minPrice} F` });
  if (maxPrice) chips.push({ key: "max_price", label: `Max ${maxPrice} F` });
  if (q) chips.push({ key: "q", label: `"${q}"` });
  if (ordering && ordering !== "-created_at") {
    const sortLabels: Record<string, string> = {
      created_at: "Plus anciennes",
      price: "Prix ↑",
      "-price": "Prix ↓",
    };
    chips.push({ key: "ordering", label: sortLabels[ordering] || ordering });
  }

  if (chips.length === 0) return null;

  function removeFilter(key: string) {
    const next = new URLSearchParams(params.toString());
    next.delete(key);
    const qs = next.toString();
    replaceUrlIfChanged(router, "/", params.toString(), qs ? `/?${qs}` : "/");
  }

  function clearAll() {
    const seller = params.get("seller");
    replaceUrlIfChanged(
      router,
      "/",
      params.toString(),
      seller ? `/?seller=${encodeURIComponent(seller)}` : "/"
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => removeFilter(chip.key)}
          className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-encre ring-1 ring-encre/15 hover:ring-terracotta/40"
        >
          {chip.label}
          <span className="text-encre/40">×</span>
        </button>
      ))}
      <button type="button" onClick={clearAll} className="text-xs font-semibold text-terracotta hover:underline">
        Tout effacer
      </button>
    </div>
  );
}
