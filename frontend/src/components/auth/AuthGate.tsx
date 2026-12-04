"use client";

import type { ReactNode } from "react";

import { AuthScreen } from "@/lib/auth-screen";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";

interface AuthGateProps {
  children: ReactNode;
  loadingLabel?: string;
}

export function AuthGate({ children, loadingLabel = "Chargement..." }: AuthGateProps) {
  const { user, loading } = useRequireAuth();
  return (
    <AuthScreen loading={loading} user={user} loadingLabel={loadingLabel}>
      {children}
    </AuthScreen>
  );
}
