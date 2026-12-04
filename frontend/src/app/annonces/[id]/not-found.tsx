import Link from "next/link";

import { Button } from "@/components/ui/Button";

export default function ListingNotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <section className="w-full max-w-lg rounded-2xl bg-white p-8 ring-1 ring-encre/8">
        <p className="text-5xl">👗</p>
        <h1 className="font-display mt-4 text-2xl font-bold">Annonce introuvable</h1>
        <p className="mt-2 text-sm text-encre/60">
          Cette pépite n&apos;est plus disponible — vendue, archivée ou retirée du yougou.
        </p>
      </section>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button>Retour au feed</Button>
        </Link>
        <Link href="/vendeurs">
          <Button variant="secondary">Voir les vendeurs</Button>
        </Link>
      </div>
    </div>
  );
}
