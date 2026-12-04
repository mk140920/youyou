"use client";

import Link from "next/link";
import { Suspense } from "react";

import { useAuth } from "@/lib/auth";
import { useNotificationCount } from "@/lib/hooks/useNotificationCount";
import { usePendingPurchasesCount } from "@/lib/hooks/usePendingPurchasesCount";
import { usePendingSalesCount } from "@/lib/hooks/usePendingSalesCount";
import { useUnreadMessages } from "@/lib/hooks/useUnreadMessages";

import { GuestHomeCTA } from "./GuestHomeCTA";

function GuestHomeCTASkeleton() {
  return <section className="h-44 animate-pulse rounded-2xl bg-encre/5" aria-hidden />;
}

export function HomeQuickActions() {
  const { user, loading } = useAuth();
  const unread = useUnreadMessages();
  const notifications = useNotificationCount();
  const pendingSales = usePendingSalesCount();
  const pendingPurchases = usePendingPurchasesCount();

  if (loading) return null;
  if (!user) {
    return (
      <Suspense fallback={<GuestHomeCTASkeleton />}>
        <GuestHomeCTA />
      </Suspense>
    );
  }

  const favoritesCount = user.favorites_count ?? 0;
  const achatsBadge = user.user_type === "vendeur_pro" ? pendingSales : pendingPurchases;

  const actions = [
    { href: "/favoris", label: "Favoris", icon: "❤️", badge: favoritesCount },
    { href: "/messages", label: "Messages", icon: "💬", badge: unread },
    { href: "/notifications", label: "Activité", icon: "🔔", badge: notifications },
    { href: "/vendeurs", label: "Vendeurs", icon: "🛍️", badge: 0 },
    {
      href: user.user_type === "vendeur_pro" ? "/publier" : "/transactions",
      label: user.user_type === "vendeur_pro" ? "Vendre" : "Achats",
      icon: user.user_type === "vendeur_pro" ? "➕" : "💳",
      badge: achatsBadge,
    },
  ];

  return (
    <section className="rounded-2xl bg-white p-4 ring-1 ring-encre/8">
      <p className="mb-3 text-sm font-semibold text-encre/70">
        Salut {user.first_name || user.display_name} — où tu veux aller ?
      </p>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="relative flex shrink-0 flex-col items-center gap-1 rounded-xl bg-ivoire px-4 py-3 text-center text-xs font-semibold text-encre transition hover:bg-terracotta/10"
          >
            <span className="text-lg">{action.icon}</span>
            {action.label}
            {action.badge > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[9px] font-bold text-white">
                {action.badge > 9 ? "9+" : action.badge}
              </span>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
