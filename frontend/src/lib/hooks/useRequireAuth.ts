"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { loginPath } from "@/lib/auth-redirect";
import { useAuth } from "@/lib/auth";
import { safeRouterReplace } from "@/lib/safe-router";

export function useRequireAuth() {
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  useEffect(() => {
    if (auth.loading || auth.user) return;
    if (pathname.startsWith("/connexion") || pathname.startsWith("/inscription")) return;

    const next = search ? `${pathname}?${search}` : pathname;
    safeRouterReplace(router, loginPath(next));
  }, [auth.user, auth.loading, router, pathname, search]);

  return auth;
}
