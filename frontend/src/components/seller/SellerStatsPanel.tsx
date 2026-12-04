"use client";

import { labelFor, CATEGORIES } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { formatResponseTime, isFastResponder } from "@/lib/seller-stats";
import type { SellerStats } from "@/lib/types";

interface SellerStatsPanelProps {
  stats: SellerStats;
  activeCategory?: string;
  onCategorySelect?: (category: string) => void;
  onScrollToListings?: () => void;
}

export function SellerStatsPanel({
  stats,
  activeCategory = "",
  onCategorySelect,
  onScrollToListings,
}: SellerStatsPanelProps) {
  const responseLabel = formatResponseTime(stats.avg_response_minutes);
  const fastResponder = isFastResponder(stats.avg_response_minutes);

  const cards = [
    { label: "Ventes", value: String(stats.sales_count), icon: "🛍️" },
    {
      label: "Annonces actives",
      value: String(stats.active_listings),
      icon: "👗",
      action: onScrollToListings,
    },
    { label: "Vues totales", value: String(stats.total_views), icon: "👀" },
    { label: "Revenus net", value: `${formatPrice(stats.revenue_fcfa)} F`, icon: "💰" },
    {
      label: "Note moyenne",
      value: stats.rating_count > 0 ? `${stats.rating_avg}/5` : "—",
      icon: "⭐",
    },
    { label: "Avis", value: String(stats.rating_count), icon: "💬" },
    {
      label: fastResponder ? "Répond vite" : "Réponse moy.",
      value: fastResponder ? "< 1 h" : responseLabel,
      icon: "⚡",
      highlight: fastResponder,
    },
  ];

  const breakdown = stats.category_breakdown || {};
  const categories = Object.keys(breakdown).filter((key) => breakdown[key] > 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {cards.map((card) => {
          const content = (
            <>
              <p className="text-lg">{card.icon}</p>
              <p className="mt-1 font-display text-xl font-bold">{card.value}</p>
              <p className="text-xs text-encre/60">{card.label}</p>
            </>
          );

          if (card.action) {
            return (
              <button
                key={card.label}
                type="button"
                onClick={card.action}
                className="rounded-xl bg-white p-4 text-left ring-1 ring-encre/8 transition hover:ring-terracotta/40"
              >
                {content}
              </button>
            );
          }

          return (
            <div
              key={card.label}
              className={`rounded-xl bg-white p-4 ring-1 ${
                "highlight" in card && card.highlight ? "ring-vert-wax/50 bg-vert-wax/5" : "ring-encre/8"
              }`}
            >
              {content}
            </div>
          );
        })}
      </div>

      {categories.length > 0 && onCategorySelect && (
        <div className="rounded-xl bg-white p-4 ring-1 ring-encre/8">
          <p className="mb-2 text-sm font-semibold text-encre/70">Catégories en vitrine</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onCategorySelect("")}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                activeCategory === ""
                  ? "bg-encre text-white"
                  : "bg-ivoire text-encre/70 ring-1 ring-encre/10"
              }`}
            >
              Tout ({stats.active_listings})
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => onCategorySelect(category)}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                  activeCategory === category
                    ? "bg-encre text-white"
                    : "bg-ivoire text-encre/70 ring-1 ring-encre/10"
                }`}
              >
                {labelFor(CATEGORIES, category)} ({breakdown[category]})
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
