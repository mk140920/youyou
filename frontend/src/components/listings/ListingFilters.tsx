"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import { replaceUrlIfChanged } from "@/lib/replace-url-if-changed";
import { CATEGORIES, CITIES, LISTING_SORT_OPTIONS, SIZES } from "@/lib/constants";

function buildQueryParams(values: {
  category: string;
  city: string;
  size: string;
  deliveryMode: string;
  minPrice: string;
  maxPrice: string;
  q: string;
  ordering: string;
  seller: string;
}) {
  const next = new URLSearchParams();
  if (values.seller) next.set("seller", values.seller);
  if (values.category) next.set("category", values.category);
  if (values.city) next.set("city", values.city);
  if (values.size) next.set("size", values.size);
  if (values.deliveryMode) next.set("delivery_mode", values.deliveryMode);
  if (values.minPrice) next.set("min_price", values.minPrice);
  if (values.maxPrice) next.set("max_price", values.maxPrice);
  if (values.q) next.set("q", values.q);
  if (values.ordering && values.ordering !== "-created_at") next.set("ordering", values.ordering);
  return next;
}

export function ListingFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [category, setCategory] = useState(params.get("category") || "");
  const [city, setCity] = useState(params.get("city") || "");
  const [size, setSize] = useState(params.get("size") || "");
  const [deliveryMode, setDeliveryMode] = useState(params.get("delivery_mode") || "");
  const [minPrice, setMinPrice] = useState(params.get("min_price") || "");
  const [maxPrice, setMaxPrice] = useState(params.get("max_price") || "");
  const [q, setQ] = useState(params.get("q") || "");
  const [ordering, setOrdering] = useState(params.get("ordering") || "-created_at");
  const [open, setOpen] = useState(false);

  const debouncedQ = useDebouncedValue(q, 400);
  const debouncedMinPrice = useDebouncedValue(minPrice, 500);
  const debouncedMaxPrice = useDebouncedValue(maxPrice, 500);
  const searchPending = q.trim() !== debouncedQ.trim();

  useEffect(() => {
    setCategory(params.get("category") || "");
    setCity(params.get("city") || "");
    setSize(params.get("size") || "");
    setDeliveryMode(params.get("delivery_mode") || "");
    setMinPrice(params.get("min_price") || "");
    setMaxPrice(params.get("max_price") || "");
    setQ(params.get("q") || "");
    setOrdering(params.get("ordering") || "-created_at");
  }, [params]);

  const pushFilters = useCallback(
    (overrides: Partial<{ category: string; city: string; size: string; deliveryMode: string; minPrice: string; maxPrice: string; q: string; ordering: string; seller: string }> = {}) => {
      const values = {
        category,
        city,
        size,
        deliveryMode,
        minPrice,
        maxPrice,
        q,
        ordering,
        seller: params.get("seller") || "",
        ...overrides,
      };
      const next = buildQueryParams(values);
      const qs = next.toString();
      replaceUrlIfChanged(router, "/", params.toString(), qs ? `/?${qs}` : "/");
      setOpen(false);
    },
    [category, city, size, deliveryMode, minPrice, maxPrice, q, ordering, router, params]
  );

  useEffect(() => {
    if (debouncedQ === (params.get("q") || "")) return;
    pushFilters({ q: debouncedQ });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ]);

  useEffect(() => {
    const currentMin = params.get("min_price") || "";
    const currentMax = params.get("max_price") || "";
    if (debouncedMinPrice === currentMin && debouncedMaxPrice === currentMax) return;
    pushFilters({ minPrice: debouncedMinPrice, maxPrice: debouncedMaxPrice });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedMinPrice, debouncedMaxPrice]);

  const reset = () => {
    setCategory("");
    setCity("");
    setSize("");
    setDeliveryMode("");
    setMinPrice("");
    setMaxPrice("");
    setQ("");
    setOrdering("-created_at");
    replaceUrlIfChanged(router, pathname, params.toString(), "/");
    setOpen(false);
  };

  const activeFilterCount = [params.get("seller"), params.get("q"), category, city, size, deliveryMode, minPrice, maxPrice, ordering !== "-created_at" ? ordering : ""].filter(Boolean).length;

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          placeholder="Cherche ta pépite yougou-yougou..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="flex-1"
          aria-label="Rechercher une annonce"
        />
        {searchPending && (
          <span className="self-center text-xs font-semibold text-terracotta">...</span>
        )}
        <Button variant="outline" onClick={() => setOpen(!open)} className="md:hidden">
          Filtres{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
        </Button>
      </div>

      <div className={`grid gap-3 md:grid-cols-4 ${open ? "block" : "hidden md:grid"}`}>
        <Select
          label="Catégorie"
          options={[{ value: "", label: "Toutes" }, ...CATEGORIES]}
          value={category}
          onChange={(e) => {
            const value = e.target.value;
            setCategory(value);
            pushFilters({ category: value });
          }}
        />
        <Select
          label="Ville"
          options={[{ value: "", label: "Toutes" }, ...CITIES]}
          value={city}
          onChange={(e) => {
            const value = e.target.value;
            setCity(value);
            pushFilters({ city: value });
          }}
        />
        <Select
          label="Taille"
          options={[{ value: "", label: "Toutes" }, ...SIZES]}
          value={size}
          onChange={(e) => {
            const value = e.target.value;
            setSize(value);
            pushFilters({ size: value });
          }}
        />
        <Select
          label="Paiement / remise"
          options={[
            { value: "", label: "Tous" },
            { value: "in_app", label: "Mobile Money / Wave" },
            { value: "in_person", label: "Remise en main propre" },
          ]}
          value={deliveryMode}
          onChange={(e) => {
            const value = e.target.value;
            setDeliveryMode(value);
            pushFilters({ deliveryMode: value });
          }}
        />
        <Input
          label="Prix min"
          type="number"
          placeholder="500"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
        />
        <Input
          label="Prix max"
          type="number"
          placeholder="50000"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
        />
        <Select
          label="Tri"
          options={LISTING_SORT_OPTIONS}
          value={ordering}
          onChange={(e) => {
            const value = e.target.value;
            setOrdering(value);
            pushFilters({ ordering: value });
          }}
        />
        <div className="flex items-end">
          <Button variant="ghost" onClick={reset} fullWidth>
            Tout effacer
          </Button>
        </div>
      </div>
    </div>
  );
}
