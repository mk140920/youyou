"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { useAuth } from "@/lib/auth";
import { authNextFromLocation, loginPath, signupPath } from "@/lib/auth-redirect";
import { useNotificationCount } from "@/lib/hooks/useNotificationCount";
import { usePendingPurchasesCount } from "@/lib/hooks/usePendingPurchasesCount";
import { usePendingSalesCount } from "@/lib/hooks/usePendingSalesCount";
import { useUnreadMessages } from "@/lib/hooks/useUnreadMessages";

type NavLink = {
  href: string;
  label: string;
  icon: string;
  accent?: boolean;
  messageBadge?: boolean;
  notifyBadge?: boolean;
  favoritesBadge?: boolean;
  pendingSalesBadge?: boolean;
  pendingPurchasesBadge?: boolean;
  transactionsTab?: "buyer" | "seller";
};

const guestLinks: NavLink[] = [
  { href: "/", label: "Explorer", icon: "🔍" },
  { href: "/vendeurs", label: "Vendeurs", icon: "🛍️" },
  { href: "/connexion", label: "Connexion", icon: "👋", accent: true },
  { href: "/inscription", label: "Inscrire", icon: "✨" },
];

const buyerLinks: NavLink[] = [
  { href: "/", label: "Explorer", icon: "🔍" },
  { href: "/favoris", label: "Favoris", icon: "❤️", favoritesBadge: true },
  { href: "/transactions", label: "Achats", icon: "💳", pendingPurchasesBadge: true, transactionsTab: "buyer" },
  { href: "/messages", label: "Msgs", icon: "💬", messageBadge: true },
  { href: "/profil", label: "Profil", icon: "👤", notifyBadge: true },
];

const sellerLinks: NavLink[] = [
  { href: "/publier", label: "Vendre", icon: "➕", accent: true },
  { href: "/favoris", label: "Favoris", icon: "❤️", favoritesBadge: true },
  { href: "/transactions?tab=seller", label: "Ventes", icon: "💳", pendingSalesBadge: true, transactionsTab: "seller" },
  { href: "/messages", label: "Msgs", icon: "💬", messageBadge: true },
  { href: "/profil", label: "Profil", icon: "👤", notifyBadge: true },
];

function isNavLinkActive(pathname: string, searchParams: URLSearchParams, link: NavLink): boolean {
  const [path, query] = link.href.split("?");
  if (pathname !== path && !pathname.startsWith(`${path}/`)) return false;

  if (link.transactionsTab) {
    const tab = searchParams.get("tab");
    if (link.transactionsTab === "seller") return tab === "seller";
    return tab !== "seller";
  }

  if (query) {
    const expected = new URLSearchParams(query);
    for (const [key, value] of expected.entries()) {
      if (searchParams.get(key) !== value) return false;
    }
  }

  return pathname === path || pathname.startsWith(`${path}/`);
}

export function BottomNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const unread = useUnreadMessages();
  const notifyCount = useNotificationCount();
  const pendingSales = usePendingSalesCount();
  const pendingPurchases = usePendingPurchasesCount();
  const favoritesCount = user?.favorites_count ?? 0;

  const links = useMemo(() => {
    if (!user) return guestLinks;
    return user.user_type === "vendeur_pro" ? sellerLinks : buyerLinks;
  }, [user]);

  if (/^\/messages\/[^/]+$/.test(pathname)) {
    return null;
  }

  const authNext = authNextFromLocation(pathname, searchParams.toString());

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-encre/10 bg-white/95 backdrop-blur-md md:hidden"
      aria-label="Navigation principale"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-1 py-1.5">
        {links.map((link) => {
          const href =
            !user && link.href === "/connexion"
              ? loginPath(authNext)
              : !user && link.href === "/inscription"
                ? signupPath(authNext)
                : link.href;
          const active = isNavLinkActive(pathname, searchParams, link);
          const badgeCount = link.notifyBadge
            ? notifyCount
            : link.pendingSalesBadge
              ? pendingSales
              : link.pendingPurchasesBadge
                ? pendingPurchases
                : link.messageBadge
                  ? unread
                  : link.favoritesBadge
                    ? favoritesCount
                    : 0;

          return (
            <Link
              key={link.href}
              href={href}
              aria-current={active ? "page" : undefined}
              aria-label={
                badgeCount > 0
                  ? `${link.label}, ${badgeCount} notification${badgeCount > 1 ? "s" : ""}`
                  : link.label
              }
              className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-[10px] font-semibold transition ${
                active
                  ? link.accent
                    ? "text-white"
                    : "text-terracotta"
                  : link.accent
                    ? "text-terracotta"
                    : "text-encre/50"
              } ${link.accent && !active ? "bg-terracotta/10" : ""} ${link.accent && active ? "bg-terracotta" : ""}`}
            >
              <span className="text-lg leading-none">{link.icon}</span>
              <span className="max-w-full truncate">{link.label}</span>
              {badgeCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-0.5 text-[9px] font-bold text-white">
                  {badgeCount > 9 ? "9+" : badgeCount}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
