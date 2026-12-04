"use client";

import { Button } from "@/components/ui/Button";

export default function TransactionsError({ reset }: { reset: () => void }) {
  return (
    <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-encre/8">
      <p className="text-3xl">💳</p>
      <h2 className="mt-3 font-display text-lg font-bold">Impossible de charger tes transactions</h2>
      <p className="mt-2 text-sm text-encre/60">Vérifie ta connexion et réessaie.</p>
      <Button className="mt-4" onClick={reset}>
        Réessayer
      </Button>
    </div>
  );
}
