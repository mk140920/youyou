import Link from "next/link";

import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <section className="w-full max-w-lg rounded-2xl bg-gradient-to-br from-terracotta to-[#8a3309] p-8 text-white">
        <p className="text-5xl">🧺</p>
        <h1 className="font-display mt-4 text-3xl font-bold">Page introuvable</h1>
        <p className="mt-2 text-sm text-white/90">
          Cette pépite s&apos;est échappée du yougou-yougou. Retourne fouiller ailleurs !
        </p>
      </section>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button>Retour au feed</Button>
        </Link>
        <Link href="/vendeurs">
          <Button variant="secondary">Voir les vendeurs</Button>
        </Link>
        <Link href="/connexion">
          <Button variant="outline">Connexion</Button>
        </Link>
      </div>
    </div>
  );
}
