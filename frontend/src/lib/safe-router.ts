"use client";

import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

type RouterLike = Pick<AppRouterInstance, "replace">;

export function safeRouterReplace(
  router: RouterLike,
  href: string,
  options?: { scroll?: boolean }
) {
  if (typeof window === "undefined") return;

  const run = () => {
    try {
      router.replace(href, options);
    } catch {
      window.location.assign(href);
    }
  };

  window.setTimeout(run, 0);
}

type PushRouterLike = Pick<AppRouterInstance, "push">;

export function safeRouterPush(
  router: PushRouterLike,
  href: string,
  options?: { scroll?: boolean }
) {
  if (typeof window === "undefined") return;

  const run = () => {
    try {
      router.push(href, options);
    } catch {
      window.location.assign(href);
    }
  };

  window.setTimeout(run, 0);
}
