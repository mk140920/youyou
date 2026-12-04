"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { AuthGate } from "@/components/auth/AuthGate";
import { ApiErrorState } from "@/components/ui/ApiErrorState";
import { TransactionRowSkeleton } from "@/components/ui/Skeleton";
import { formatRelative } from "@/lib/format";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import {
  countActionableNotifications,
  fetchNotifications,
  isActionableNotification,
  type AppNotification,
} from "@/lib/notifications";
import { subscribeNotificationRefresh } from "@/lib/notification-events";

const TYPE_ICONS: Record<AppNotification["type"], string> = {
  message: "💬",
  seller_replied: "⚡",
  buyer_message: "💬",
  sale_pending: "🤝",
  purchase_pending: "⏳",
  review_request: "⭐",
  sale_completed: "✨",
  purchase_completed: "🛍️",
  promotion_active: "⭐",
  promotion_expiring: "⏳",
};

const CTA_HINTS: Partial<Record<AppNotification["type"], string>> = {
  message: "Répondre →",
  seller_replied: "Voir le message →",
  buyer_message: "Répondre →",
  sale_pending: "Confirmer →",
  purchase_pending: "Suivre →",
  review_request: "Laisser un avis →",
  promotion_expiring: "Renouveler →",
};

function NotificationRow({ item }: { item: AppNotification }) {
  const actionable = isActionableNotification(item);
  const cta = CTA_HINTS[item.type];

  return (
    <Link
      href={item.href}
      className={`flex gap-3 rounded-2xl bg-white p-4 ring-1 transition hover:ring-terracotta/30 ${
        actionable
          ? "border-l-4 border-l-or-wax ring-or-wax/20"
          : item.type === "seller_replied"
            ? "ring-vert-wax/30 bg-vert-wax/5"
            : "ring-encre/8"
      }`}
    >
      <span className="text-2xl">{TYPE_ICONS[item.type]}</span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{item.title}</p>
        <p className="truncate text-sm text-encre/60">{item.body}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-encre/40">
          <span>{formatRelative(item.created_at)}</span>
          {cta && actionable && <span className="font-semibold text-terracotta">{cta}</span>}
        </div>
      </div>
    </Link>
  );
}

function NotificationsContent() {
  const { user } = useRequireAuth();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    setFetchError(false);
    try {
      const data = await fetchNotifications(user.id);
      setItems(data);
    } catch {
      setItems([]);
      setFetchError(true);
    } finally {
      setFetching(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    setFetching(true);
    loadNotifications();
    const unsubscribe = subscribeNotificationRefresh(loadNotifications);
    const interval = setInterval(loadNotifications, 25000);

    function onFocus() {
      loadNotifications();
    }
    function onVisibilityChange() {
      if (document.visibilityState === "visible") loadNotifications();
    }

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      unsubscribe();
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [user, loadNotifications]);

  const actionableItems = useMemo(() => items.filter(isActionableNotification), [items]);
  const recentItems = useMemo(() => items.filter((item) => !isActionableNotification(item)), [items]);
  const actionable = countActionableNotifications(items);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold">Activité</h1>
            <p className="mt-1 text-sm text-encre/60">
              {actionable > 0
                ? `${actionable} action${actionable > 1 ? "s" : ""} en attente`
                : "Tu es à jour — brille !"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFetching(true);
                loadNotifications();
              }}
              className="text-sm font-semibold text-terracotta hover:underline"
            >
              Actualiser
            </button>
            <Link
              href={user?.user_type === "vendeur_pro" ? "/transactions?tab=seller" : "/transactions?tab=buyer"}
              className="rounded-xl bg-vert-wax/10 px-3 py-2 text-xs font-semibold text-vert-wax hover:bg-vert-wax/20"
            >
              {user?.user_type === "vendeur_pro" ? "Mes ventes →" : "Mes achats →"}
            </Link>
          </div>
        </div>
      </div>

      {fetching ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <TransactionRowSkeleton key={i} />
          ))}
        </div>
      ) : fetchError ? (
        <ApiErrorState onRetry={() => { setFetching(true); loadNotifications(); }} />
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-encre/8">
          <p className="text-4xl">🔔</p>
          <p className="mt-3 text-encre/60">Rien de neuf pour l&apos;instant.</p>
          <Link href="/" className="mt-3 inline-block text-sm font-semibold text-terracotta hover:underline">
            Explorer le feed →
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {actionableItems.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wide text-or-wax">À traiter</h2>
              {actionableItems.map((item) => (
                <NotificationRow key={item.id} item={item} />
              ))}
            </section>
          )}

          {recentItems.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wide text-encre/40">Récent</h2>
              {recentItems.map((item) => (
                <NotificationRow key={item.id} item={item} />
              ))}
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <AuthGate loadingLabel="Chargement de ton activité...">
      <NotificationsContent />
    </AuthGate>
  );
}
