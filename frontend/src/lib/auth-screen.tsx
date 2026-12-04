import type { ReactNode } from "react";

interface AuthScreenProps {
  loading: boolean;
  user: unknown;
  loadingLabel?: string;
  children: ReactNode;
}

export function AuthScreen({
  loading,
  user,
  loadingLabel = "Chargement...",
  children,
}: AuthScreenProps) {
  if (loading) {
    return <div className="py-20 text-center text-encre/50">{loadingLabel}</div>;
  }

  if (!user) {
    return <div className="py-20 text-center text-encre/50">Redirection...</div>;
  }

  return children;
}
