"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/Button";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-encre/8">
      <p className="text-4xl">😵</p>
      <h1 className="mt-4 font-display text-xl font-bold">Oups, un souci est survenu</h1>
      <p className="mt-2 text-sm text-encre/60">
        Recharge la page ou retourne au feed pour continuer à fouiller.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button onClick={reset}>Réessayer</Button>
        <Button variant="outline" onClick={() => (window.location.href = "/")}>
          Retour au feed
        </Button>
      </div>
    </div>
  );
}
