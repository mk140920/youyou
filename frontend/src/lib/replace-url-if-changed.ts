import { safeRouterReplace } from "@/lib/safe-router";

interface RouterLike {
  replace: (href: string, options?: { scroll?: boolean }) => void;
}

export function replaceUrlIfChanged(
  router: RouterLike,
  pathname: string,
  currentSearch: string,
  targetPath: string,
  options?: { scroll?: boolean }
) {
  const normalizedCurrent = currentSearch ? `${pathname}?${currentSearch}` : pathname;
  if (normalizedCurrent === targetPath) return;
  safeRouterReplace(router, targetPath, options);
}
