"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { authNextFromLocation, bienvenuePath } from "@/lib/auth-redirect";
import { useAuth } from "@/lib/auth";
import { safeRouterReplace } from "@/lib/safe-router";

const AUTH_PATHS = ["/bienvenue", "/connexion", "/inscription"];
const PUBLIC_PREFIXES = ["/vendeurs", "/vendeur/"];

function isOnboardingExempt(pathname: string): boolean {
  if (AUTH_PATHS.some((path) => pathname.startsWith(path))) return true;
  if (pathname === "/" || pathname === "/profil") return true;
  if (PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return true;
  if (/^\/annonces\/[^/]+$/.test(pathname)) return true;
  return false;
}

export function useRequireOnboarding() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  useEffect(() => {
    if (loading || !user || user.onboarding_completed) return;
    if (isOnboardingExempt(pathname)) return;

    const next = authNextFromLocation(pathname, search);
    safeRouterReplace(router, bienvenuePath(next));
  }, [user, loading, pathname, search, router]);
}
