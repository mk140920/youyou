"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { labelFor, SIZES } from "@/lib/constants";
import { replaceUrlIfChanged } from "@/lib/replace-url-if-changed";

const QUICK_SIZES = ["s", "m", "l", "xl"] as const;

export function QuickSizeFilters() {
  const params = useSearchParams();
  const router = useRouter();
  const activeSize = params.get("size") || "";

  function toggleSize(size: string) {
    const next = new URLSearchParams(params.toString());
    if (activeSize === size) {
      next.delete("size");
    } else {
      next.set("size", size);
    }
    const qs = next.toString();
    replaceUrlIfChanged(router, "/", params.toString(), qs ? `/?${qs}` : "/");
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold text-encre/50">Tailles :</span>
      <button
        type="button"
        onClick={() => {
          const next = new URLSearchParams(params.toString());
          next.delete("size");
          const qs = next.toString();
          replaceUrlIfChanged(router, "/", params.toString(), qs ? `/?${qs}` : "/");
        }}
        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
          activeSize === "" ? "bg-encre text-white" : "bg-white text-encre/60 ring-1 ring-encre/10"
        }`}
      >
        Toutes
      </button>
      {QUICK_SIZES.map((size) => (
        <button
          key={size}
          type="button"
          onClick={() => toggleSize(size)}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
            activeSize === size ? "bg-encre text-white" : "bg-white text-encre/60 ring-1 ring-encre/10"
          }`}
        >
          {labelFor(SIZES, size)}
        </button>
      ))}
    </div>
  );
}
