"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import type { User } from "@/lib/types";

interface BecomeSellerPanelProps {
  variant?: "banner" | "page";
  onUpgraded?: () => void;
}

export function BecomeSellerPanel({ variant = "banner", onUpgraded }: BecomeSellerPanelProps) {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [upgrading, setUpgrading] = useState(false);

  if (!user || user.user_type === "vendeur_pro") {
    return null;
  }

  async function upgrade() {
    setUpgrading(true);
    try {
      await apiFetch<User>("/users/me/", {
        method: "PATCH",
        body: JSON.stringify({ user_type: "vendeur_pro" }),
      });
      await refreshUser();
      toast("Compte vendeur activé — publie ta première annonce !", "success");
      onUpgraded?.();
    } catch (err) {
      toast(getApiErrorMessage(err, "Impossible d'activer le compte vendeur."), "error");
    } finally {
      setUpgrading(false);
    }
  }

  if (variant === "page") {
    return (
      <div className="mx-auto max-w-lg space-y-6">
        <section className="rounded-2xl bg-gradient-to-br from-terracotta/15 to-or-wax/10 p-8 text-center ring-1 ring-terracotta/20">
          <p className="text-4xl">🛍️</p>
          <h1 className="font-display mt-3 text-2xl font-bold">Passe en vendeur pro</h1>
          <p className="mt-2 text-sm text-encre/70">
            Publie tes pièces, gère tes ventes et reçois des paiements Mobile Money ou en main propre.
          </p>
          <ul className="mt-4 space-y-2 text-left text-sm text-encre/80">
            <li>📸 Annonces multi-photos avec compression auto</li>
            <li>💬 Messagerie directe avec les acheteurs</li>
            <li>⭐ Boost payant simulé pour mettre en avant</li>
            <li>🤝 Confirmation des remises en main propre</li>
          </ul>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button onClick={upgrade} disabled={upgrading}>
              {upgrading ? "Activation..." : "Activer mon compte vendeur"}
            </Button>
            <Link href="/">
              <Button variant="outline">Explorer le feed</Button>
            </Link>
          </div>
          <p className="mt-4 text-xs text-encre/50">
            Gratuit pour le MVP — tu pourras toujours acheter en tant qu&apos;acheteur.
          </p>
        </section>
      </div>
    );
  }

  return (
    <section className="rounded-2xl bg-gradient-to-br from-terracotta/10 to-or-wax/10 p-5 ring-1 ring-terracotta/20">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold uppercase tracking-wide text-terracotta">Tu veux vendre ?</p>
          <h2 className="font-display mt-1 text-lg font-bold">Passe en vendeur pro</h2>
          <p className="mt-1 text-sm text-encre/70">
            Publie tes annonces, gère tes ventes et reçois les paiements sur YOUGOU.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button onClick={upgrade} disabled={upgrading} variant="secondary">
            {upgrading ? "..." : "Activer"}
          </Button>
          <Link href="/publier">
            <Button variant="outline">En savoir plus</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
