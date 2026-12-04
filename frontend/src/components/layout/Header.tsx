"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/lib/auth";
import { authNextFromLocation, loginPath, signupPath } from "@/lib/auth-redirect";
import { useNotificationCount } from "@/lib/hooks/useNotificationCount";
import { usePendingPurchasesCount } from "@/lib/hooks/usePendingPurchasesCount";
import { usePendingSalesCount } from "@/lib/hooks/usePendingSalesCount";
import { useUnreadMessages } from "@/lib/hooks/useUnreadMessages";

const navLinks = [
  { href: "/vendeurs", label: "Vendeurs" },
  { href: "/favoris", label: "Favoris", favoritesBadge: true },
  { href: "/notifications", label: "Activité", notifyBadge: true },
  { href: "/messages", label: "Messages", messageBadge: true },
  { href: "/transactions", label: "Transactions", pendingBadge: true },
  { href: "/publier", label: "Vendre", accent: true },
];

function isTransactionsLinkActive(pathname: string, searchParams: URLSearchParams, isSeller: boolean): boolean {
  if (pathname !== "/transactions") return false;
  const tab = searchParams.get("tab");
  if (isSeller) return tab === "seller" || tab === null;
  return tab !== "seller";
}

export function Header() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const unread = useUnreadMessages();
  const notifyCount = useNotificationCount();
  const pendingSales = usePendingSalesCount();
  const pendingPurchases = usePendingPurchasesCount();
  const isSeller = user?.user_type === "vendeur_pro";
  const pendingTransactions = isSeller ? pendingSales : pendingPurchases;
  const authNext = authNextFromLocation(pathname, searchParams.toString());
  const visibleNavLinks = navLinks.filter((link) => link.href !== "/publier" || isSeller);

  return (
    <header className="sticky top-0 z-40 border-b border-encre/10 bg-ivoire/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-terracotta text-sm font-bold text-white">
            YGG
          </span>
          <div>
            <p className="font-display text-lg font-semibold leading-none text-encre">YOUGOU</p>
            <p className="text-[10px] tracking-wide text-encre/60">Fouille. Trouve. Brille.</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigation principale">
          {user ? (
            <>
              {visibleNavLinks.map((link) => {
                const href =
                  link.href === "/transactions"
                    ? isSeller
                      ? "/transactions?tab=seller"
                      : "/transactions?tab=buyer"
                    : link.href;
                const active =
                  link.href === "/transactions"
                    ? isTransactionsLinkActive(pathname, searchParams, Boolean(isSeller))
                    : pathname === link.href || pathname.startsWith(`${link.href}/`);
                const badgeCount = link.notifyBadge
                  ? notifyCount
                  : link.messageBadge
                    ? unread
                    : link.favoritesBadge
                      ? user.favorites_count ?? 0
                      : link.pendingBadge
                        ? pendingTransactions
                        : 0;
                return (
                <Link
                  key={link.href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-encre/5 ${
                    link.accent ? "text-terracotta" : "text-encre/80"
                  }`}
                >
                  {link.label}
                  {badgeCount > 0 && (
                    <span
                      className={`absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ${
                        link.notifyBadge ? "bg-or-wax text-encre" : "bg-terracotta"
                      }`}
                    >
                      {badgeCount > 9 ? "9+" : badgeCount}
                    </span>
                  )}
                </Link>
              );
              })}
              <Link
                href="/profil"
                aria-current={pathname === "/profil" ? "page" : undefined}
                className="ml-1 rounded-full bg-encre/5 px-4 py-2 text-sm font-medium hover:bg-encre/10"
              >
                {user.display_name}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/vendeurs"
                aria-current={pathname === "/vendeurs" ? "page" : undefined}
                className="rounded-lg px-3 py-2 text-sm font-medium text-encre/80 hover:bg-encre/5"
              >
                Vendeurs
              </Link>
              <Link href={loginPath(authNext)} className="rounded-lg px-3 py-2 text-sm font-medium text-encre/80 hover:bg-encre/5">
                Connexion
              </Link>
              <Link
                href={signupPath(authNext)}
                className="rounded-xl bg-terracotta px-4 py-2 text-sm font-semibold text-white"
              >
                Inscription
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function SellerBadge({
  user,
}: {
  user: { display_name: string; is_verified_seller: boolean; sales_count: number; rating_avg: string; rating_count?: number };
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-medium">{user.display_name}</span>
      {user.is_verified_seller && <Badge variant="verified">✓ Vérifié</Badge>}
      <Badge variant="premium">{user.sales_count} ventes</Badge>
      {Number(user.rating_count || 0) > 0 && (
        <Badge>★ {user.rating_avg}</Badge>
      )}
    </div>
  );
}
