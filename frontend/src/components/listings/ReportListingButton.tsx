"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { loginPath } from "@/lib/auth-redirect";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";

const REPORT_REASONS = [
  { value: "spam", label: "Spam / arnaque" },
  { value: "fake", label: "Annonce trompeuse" },
  { value: "inappropriate", label: "Contenu inapproprié" },
  { value: "other", label: "Autre" },
] as const;

interface ReportListingButtonProps {
  listingId: number;
}

export function ReportListingButton({ listingId }: ReportListingButtonProps) {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("spam");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function submit() {
    if (!user) {
      router.push(loginPath(`/annonces/${listingId}`));
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch(`/listings/${listingId}/report/`, {
        method: "POST",
        body: JSON.stringify({ reason, details }),
      });
      setDone(true);
      toast("Signalement envoyé. Merci de protéger la communauté.", "success");
      setOpen(false);
    } catch (err) {
      toast(getApiErrorMessage(err), "error");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return <p className="text-xs text-encre/50">Annonce signalée ✓</p>;
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs font-semibold text-encre/50 underline-offset-2 hover:text-red-600 hover:underline"
      >
        Signaler cette annonce
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-encre/10 bg-ivoire p-4">
      <p className="text-sm font-semibold">Signaler cette annonce</p>
      <div className="mt-3 space-y-3">
        <Select
          label="Motif"
          options={REPORT_REASONS}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <div>
          <label className="text-sm font-medium text-encre/80">Détails (optionnel)</label>
          <textarea
            className="mt-1.5 w-full rounded-xl border border-encre/15 px-3 py-2 text-sm outline-none focus:border-terracotta"
            rows={2}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Explique brièvement le problème..."
          />
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={submit} disabled={submitting}>
            {submitting ? "Envoi..." : "Envoyer"}
          </Button>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Annuler
          </Button>
        </div>
      </div>
    </div>
  );
}
