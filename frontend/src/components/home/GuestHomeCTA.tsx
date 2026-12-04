"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/Button";
import { authNextFromLocation, loginPath, signupPath } from "@/lib/auth-redirect";

export function GuestHomeCTA() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const authNext = authNextFromLocation(pathname, searchParams.toString());

  return (
    <section className="rounded-2xl bg-gradient-to-br from-encre to-[#2a2520] p-5 text-white ring-1 ring-encre/20">
      <p className="text-sm font-semibold uppercase tracking-widest text-white/70">Rejoins le yougou</p>
      <h2 className="font-display mt-2 text-xl font-bold leading-snug">
        Trouve des pièces uniques à Abidjan — en confiance.
      </h2>
      <ul className="mt-3 space-y-1 text-sm text-white/85">
        <li>❤️ Sauvegarde tes coups de cœur</li>
        <li>💬 Négocie direct avec les vendeurs</li>
        <li>🤝 Mobile Money ou remise en main propre</li>
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={signupPath(authNext)}>
          <Button>Créer un compte</Button>
        </Link>
        <Link href={loginPath(authNext)}>
          <Button variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20">
            Connexion
          </Button>
        </Link>
        <Link href="/vendeurs">
          <Button variant="ghost" className="text-white hover:bg-white/10">
            Vendeurs →
          </Button>
        </Link>
      </div>
    </section>
  );
}
