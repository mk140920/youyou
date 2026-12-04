export function loginPath(next?: string | null): string {
  if (!next || next.startsWith("/connexion") || next.startsWith("/inscription")) {
    return "/connexion";
  }
  return `/connexion?next=${encodeURIComponent(next)}`;
}

export function signupPath(next?: string | null): string {
  if (!next || next.startsWith("/connexion") || next.startsWith("/inscription")) {
    return "/inscription";
  }
  return `/inscription?next=${encodeURIComponent(next)}`;
}

export function bienvenuePath(next?: string | null): string {
  if (!next || next === "/" || next.startsWith("/bienvenue")) {
    return "/bienvenue";
  }
  return `/bienvenue?next=${encodeURIComponent(next)}`;
}

export function safeNextPath(next: string | null, fallback = "/"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return fallback;
  if (next.startsWith("/connexion") || next.startsWith("/inscription")) return fallback;
  return next;
}

export function resolvePostAuthPath(
  user: { onboarding_completed?: boolean },
  next: string
): string {
  if (!user.onboarding_completed && !next.startsWith("/bienvenue")) {
    return bienvenuePath(next);
  }
  return next;
}

export function resolveOnboardingDestination(
  user: { user_type?: string },
  next: string | null,
  fallback: string = "/"
): string {
  const destination = safeNextPath(next, fallback);
  if (destination !== "/" && !destination.startsWith("/bienvenue")) {
    return destination;
  }
  if (user.user_type === "vendeur_pro") return "/publier";
  return "/";
}

export function authNextFromLocation(pathname: string, search: string): string {
  return search ? `${pathname}?${search}` : pathname;
}
