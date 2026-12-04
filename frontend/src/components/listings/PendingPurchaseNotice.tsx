import Link from "next/link";

export function PendingPurchaseNotice({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-xl bg-or-wax/15 p-4 text-sm ${className}`}>
      <p className="font-semibold text-or-wax">Demande en cours</p>
      <p className="mt-1 text-encre/70">
        Tu as déjà proposé un achat pour cette pièce. Suis l&apos;avancement dans tes transactions.
      </p>
      <Link
        href="/transactions?tab=buyer"
        className="mt-2 inline-block font-semibold text-terracotta hover:underline"
      >
        Voir ma demande →
      </Link>
    </div>
  );
}
