"use client";

import type { ReactNode } from "react";

import { useRequireOnboarding } from "@/lib/hooks/useRequireOnboarding";

export function OnboardingGuard({ children }: { children: ReactNode }) {
  useRequireOnboarding();
  return <>{children}</>;
}
