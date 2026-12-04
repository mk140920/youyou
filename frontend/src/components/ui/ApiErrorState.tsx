import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";

interface ApiErrorStateProps {
  title?: string;
  message?: string;
  emoji?: string;
  onRetry?: () => void;
  retryLabel?: string;
  action?: ReactNode;
}

export function ApiErrorState({
  title = "Connexion impossible",
  message = "Vérifie ta connexion internet et réessaie.",
  emoji = "📡",
  onRetry,
  retryLabel = "Réessayer",
  action,
}: ApiErrorStateProps) {
  return (
    <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-encre/8">
      <p className="text-4xl">{emoji}</p>
      <h2 className="mt-3 font-display text-lg font-bold">{title}</h2>
      <p className="mt-2 text-sm text-encre/60">{message}</p>
      {onRetry && (
        <Button className="mt-4" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
      {action}
    </div>
  );
}
