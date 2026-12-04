"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { MOBILE_PAYMENT_METHODS, PROMOTION_DAYS, PROMOTION_PRICE_FCFA } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { normalizeCiPhone, validateCiPhone } from "@/lib/phone";
import { useToast } from "@/lib/toast";
import type { Listing } from "@/lib/types";

interface PromoteListingPanelProps {
  listing: Listing;
  onPromoted?: (listing: Listing) => void;
  /** Masque le titre quand le panel est intégré dans une liste profil */
  embedded?: boolean;
}

export function PromoteListingPanel({ listing, onPromoted, embedded = false }: PromoteListingPanelProps) {
  const { toast } = useToast();
  const [method, setMethod] = useState("mtn");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (listing.status !== "active") return null;

  const featuredUntil = listing.featured_until ? new Date(listing.featured_until) : null;
  const isCurrentlyFeatured =
    listing.is_featured && (!featuredUntil || featuredUntil.getTime() > Date.now());

  async function handlePromote() {
    setError("");
    const phoneError = validateCiPhone(phone);
    if (phoneError) {
      setError(phoneError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ listing: Listing; detail: string }>(`/listings/${listing.id}/promote/`, {
        method: "POST",
        body: JSON.stringify({
          payment_method: method,
          phone_number: normalizeCiPhone(phone),
        }),
      });
      toast(res.detail || "Annonce mise en avant !", "success");
      onPromoted?.(res.listing);
    } catch (err) {
      const message = getApiErrorMessage(err, "Impossible de lancer la promotion.");
      setError(message);
      toast(message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className={
        embedded
          ? "space-y-4"
          : "rounded-2xl bg-gradient-to-br from-or-wax/20 to-terracotta/10 p-5 ring-1 ring-or-wax/30"
      }
    >
      {!embedded && <h3 className="font-display text-lg font-bold">⭐ Booster mon annonce</h3>}
      <p className={`text-sm text-encre/70 ${embedded ? "" : "mt-1"}`}>
        Apparais dans « Pépites du moment » pendant {PROMOTION_DAYS} jours —{" "}
        <strong>{PROMOTION_PRICE_FCFA.toLocaleString("fr-FR")} FCFA</strong> (simulation Mobile Money).
      </p>

      {isCurrentlyFeatured && featuredUntil && (
        <p className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-sm text-vert-wax">
          ✓ Déjà en avant jusqu&apos;au {formatDate(listing.featured_until!)}. Tu peux prolonger ci-dessous.
        </p>
      )}

      <div className="mt-4 space-y-2">
        {MOBILE_PAYMENT_METHODS.map((m) => (
          <label
            key={m.value}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
              method === m.value ? "border-terracotta bg-white" : "border-encre/10 bg-white/60"
            }`}
          >
            <input
              type="radio"
              name={`promote-${listing.id}`}
              value={m.value}
              checked={method === m.value}
              onChange={() => setMethod(m.value)}
            />
            <span>{m.icon}</span>
            <span className="text-sm font-medium">{m.label}</span>
          </label>
        ))}
      </div>

      <Input
        label="Numéro Mobile Money"
        placeholder="07 XX XX XX XX"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        className="mt-4"
      />

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <Button className="mt-4" fullWidth disabled={submitting} onClick={handlePromote}>
        {submitting ? "Paiement simulé..." : `Payer ${PROMOTION_PRICE_FCFA.toLocaleString("fr-FR")} FCFA et briller`}
      </Button>
    </div>
  );
}
