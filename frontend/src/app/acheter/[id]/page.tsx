"use client";

import { MediaImage } from "@/components/ui/MediaImage";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { AuthGate } from "@/components/auth/AuthGate";
import { ApiErrorState } from "@/components/ui/ApiErrorState";
import { Input } from "@/components/ui/Input";
import { PriceTag } from "@/components/ui/PriceTag";
import { apiFetch, getApiErrorMessage, ApiError } from "@/lib/api";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { PaymentMethodPicker } from "@/components/payments/PaymentMethodPicker";
import { labelFor, PAYMENT_METHODS } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { openListingConversation } from "@/lib/messaging";
import { triggerPendingPurchasesRefresh } from "@/lib/pending-purchases-events";
import { triggerPendingSalesRefresh } from "@/lib/pending-sales-events";
import { normalizeCiPhone, validateCiPhone } from "@/lib/phone";
import { useToast } from "@/lib/toast";
import type { Listing, Transaction } from "@/lib/types";

export default function CheckoutPage() {
  return (
    <AuthGate loadingLabel="Chargement du paiement...">
      <CheckoutContent />
    </AuthGate>
  );
}

function CheckoutContent() {
  const params = useParams();
  const id = params.id as string;
  const { user } = useRequireAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [listing, setListing] = useState<Listing | null>(null);
  const [listingLoading, setListingLoading] = useState(true);
  const [listingError, setListingError] = useState<"not_found" | "network" | null>(null);
  const [method, setMethod] = useState("mtn");
  const [phone, setPhone] = useState("");
  const [meetingNote, setMeetingNote] = useState("");
  const [step, setStep] = useState<"choose" | "processing" | "done">("choose");
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [error, setError] = useState("");
  const [contactingSeller, setContactingSeller] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [duplicatePending, setDuplicatePending] = useState(false);

  useEffect(() => {
    if (!user) return;
    setListingLoading(true);
    setListingError(null);
    apiFetch<Listing>(`/listings/${id}/`)
      .then((data) => {
        setListing(data);
        if (data.delivery_mode === "in_person") setMethod("in_person");
      })
      .catch((err: unknown) => {
        setListing(null);
        if (err instanceof ApiError && err.status === 404) {
          setListingError("not_found");
        } else {
          setListingError("network");
        }
      })
      .finally(() => setListingLoading(false));
  }, [id, user]);

  const availableMethods = PAYMENT_METHODS.filter((m) => {
    if (listing?.delivery_mode === "in_person") return m.value === "in_person";
    return true;
  });

  async function handlePay() {
    if (!listing || submitting) return;
    setError("");

    if (method !== "in_person") {
      const phoneError = validateCiPhone(phone);
      if (phoneError) {
        setError(phoneError);
        return;
      }
    }

    setSubmitting(true);
    setStep("processing");
    setDuplicatePending(false);

    try {
      const txn = await apiFetch<Transaction>("/payments/create/", {
        method: "POST",
        body: JSON.stringify({
          listing_id: listing.id,
          payment_method: method,
          phone_number: method !== "in_person" ? normalizeCiPhone(phone) : "",
          meeting_note: meetingNote,
        }),
      });

      if (method !== "in_person" && txn.status === "processing") {
        const confirmed = await apiFetch<Transaction>(`/payments/${txn.id}/simulate/`, { method: "POST" });
        setTransaction(confirmed);
      } else {
        setTransaction(txn);
      }
      if (method === "in_person") {
        triggerPendingPurchasesRefresh();
        triggerPendingSalesRefresh();
      }
      setStep("done");
    } catch (err) {
      const message = getApiErrorMessage(err, "Paiement impossible. Vérifie tes infos.");
      setError(message);
      setDuplicatePending(/demande.*cours|déjà en cours/i.test(message));
      setStep("choose");
    } finally {
      setSubmitting(false);
    }
  }

  async function contactSellerAfterPurchase() {
    if (!listing) return;
    setContactingSeller(true);
    try {
      const note = meetingNote.trim();
      const defaultMessage = note
        ? `Salut ! Je viens de proposer un rendez-vous : ${note}`
        : "Salut ! Je viens de proposer un rendez-vous pour cette pièce.";
      const conversationId = await openListingConversation(listing.id, defaultMessage);
      router.push(`/messages/${conversationId}`);
    } catch (err) {
      toast(getApiErrorMessage(err, "Impossible d'ouvrir la conversation."), "error");
    } finally {
      setContactingSeller(false);
    }
  }

  if (!user) {
    return null;
  }

  if (listingLoading) {
    return <div className="py-20 text-center text-encre/50">Chargement de l&apos;annonce...</div>;
  }

  if (listingError === "not_found" || !listing) {
    return (
      <ApiErrorState
        emoji="👗"
        title="Annonce introuvable"
        message="Cette annonce n'existe plus ou a été retirée."
        action={
          <Link href="/" className="mt-4 inline-block text-sm font-semibold text-terracotta hover:underline">
            Retour au feed →
          </Link>
        }
      />
    );
  }

  if (listingError === "network") {
    return (
      <ApiErrorState
        onRetry={() => {
          setListingLoading(true);
          setListingError(null);
          apiFetch<Listing>(`/listings/${id}/`)
            .then((data) => {
              setListing(data);
              if (data.delivery_mode === "in_person") setMethod("in_person");
            })
            .catch((err: unknown) => {
              setListing(null);
              setListingError(err instanceof ApiError && err.status === 404 ? "not_found" : "network");
            })
            .finally(() => setListingLoading(false));
        }}
      />
    );
  }

  if (listing.seller.id === user.id) {
    return (
      <ApiErrorState
        emoji="🛍️"
        title="C'est ton annonce"
        message="Tu ne peux pas acheter ta propre pièce. Gère-la depuis ton profil ou attends un acheteur."
        action={
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link href="/profil" className="text-sm font-semibold text-terracotta hover:underline">
              Mon profil →
            </Link>
            <Link href={`/annonces/${listing.id}`} className="text-sm font-semibold text-encre/70 hover:underline">
              Voir l&apos;annonce →
            </Link>
          </div>
        }
      />
    );
  }

  if (listing.status === "sold") {
    const feedHref = `/?category=${encodeURIComponent(listing.category)}${
      listing.size ? `&size=${encodeURIComponent(listing.size)}` : ""
    }`;
    return (
      <ApiErrorState
        emoji="✨"
        title="Déjà vendue"
        message="Cette pièce a trouvé preneur. Explore le feed pour d'autres pépites."
        action={
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link href={feedHref} className="text-sm font-semibold text-terracotta hover:underline">
              Pièces similaires →
            </Link>
            <Link href="/" className="text-sm font-semibold text-encre/70 hover:underline">
              Retour au feed →
            </Link>
          </div>
        }
      />
    );
  }

  if (listing.status !== "active") {
    return (
      <ApiErrorState
        emoji="📦"
        title="Annonce indisponible"
        message="Cette annonce n'est plus en vente pour le moment."
        action={
          <Link href={`/annonces/${listing.id}`} className="mt-4 inline-block text-sm font-semibold text-terracotta hover:underline">
            Retour à la fiche →
          </Link>
        }
      />
    );
  }

  if (listing.buyer_pending_transaction_id) {
    return (
      <ApiErrorState
        emoji="🤝"
        title="Demande déjà en cours"
        message="Tu as déjà une demande d'achat en attente pour cette pièce. Suis-la dans tes transactions."
        action={
          <Link href="/transactions?tab=buyer" className="mt-4 inline-block text-sm font-semibold text-terracotta hover:underline">
            Voir ma demande →
          </Link>
        }
      />
    );
  }

  const commission = Math.round(listing.price * 0.05);

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="rounded-2xl bg-white p-6 ring-1 ring-encre/8">
        <h1 className="font-display text-2xl font-bold">Finaliser l&apos;achat</h1>

        <div className="mt-4 flex gap-4">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-encre/5">
            {listing.primary_image ? (
              <MediaImage src={listing.primary_image} alt="" fill className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-2xl">👗</div>
            )}
          </div>
          <div>
            <p className="font-semibold">{listing.title}</p>
            <PriceTag amount={listing.price} className="mt-2" />
            <p className="mt-1 text-xs text-encre/50">Vendeur : {listing.seller.display_name}</p>
          </div>
        </div>
      </div>

      {step === "choose" && (
        <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-encre/8">
          <h2 className="font-semibold">Choisis ton mode de paiement</h2>

          <PaymentMethodPicker
            methods={availableMethods}
            value={method}
            onChange={setMethod}
          />

          {method !== "in_person" && (
            <Input
              label="Numéro Mobile Money"
              placeholder="07 XX XX XX XX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          )}

          {method === "in_person" && (
            <div>
              <label className="text-sm font-medium text-encre/80">Lieu / créneau de rendez-vous</label>
              <textarea
                className="mt-1.5 w-full rounded-xl border border-encre/15 px-4 py-3 text-sm outline-none focus:border-terracotta"
                rows={3}
                placeholder="Ex: Treichville, samedi 15h devant la friperie..."
                value={meetingNote}
                onChange={(e) => setMeetingNote(e.target.value)}
              />
            </div>
          )}

          {method !== "in_person" && (
            <div className="rounded-xl bg-ivoire p-3 text-xs text-encre/70">
              <p>Commission Yougou (5%) : <span className="font-price">{formatPrice(commission)} FCFA</span></p>
              <p className="mt-1">Paiement simulé pour le prototype — pas de débit réel.</p>
            </div>
          )}

          {error && (
            <div className="space-y-2">
              <p className="text-sm text-red-600">{error}</p>
              {duplicatePending && (
                <Link href="/transactions?tab=buyer" className="text-sm font-semibold text-terracotta hover:underline">
                  Voir ma demande en cours →
                </Link>
              )}
            </div>
          )}
          <Button fullWidth onClick={handlePay} disabled={submitting}>
            {method === "in_person" ? "Proposer un rendez-vous" : `Payer ${formatPrice(listing.price)} FCFA`}
          </Button>
        </div>
      )}

      {step === "processing" && (
        <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-encre/8">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-terracotta/20 border-t-terracotta" />
          <p className="mt-4 font-semibold">
            {method === "in_person" ? "Enregistrement..." : `Connexion à ${labelFor(PAYMENT_METHODS, method)}...`}
          </p>
          <p className="mt-1 text-sm text-encre/60">Ne quitte pas l&apos;écran</p>
        </div>
      )}

      {step === "done" && transaction && (
        <div className="space-y-4 rounded-2xl bg-vert-wax/10 p-6 text-center ring-1 ring-vert-wax/20">
          <p className="text-4xl">✨</p>
          <h2 className="font-display text-xl font-bold text-vert-wax">
            {method === "in_person" ? "Accord enregistré !" : "Paiement confirmé !"}
          </h2>
          {method !== "in_person" ? (
            <p className="text-sm text-encre/70">
              {formatPrice(transaction.amount)} FCFA débités (simulation). Commission : {formatPrice(transaction.commission)} FCFA.
            </p>
          ) : transaction.status === "pending" ? (
            <p className="text-sm text-encre/70">
              Rendez-vous proposé. Le vendeur confirmera la remise — tu recevras une notification.
            </p>
          ) : (
            <p className="text-sm text-encre/70">
              Transaction enregistrée avec succès.
            </p>
          )}
          {method === "in_person" && transaction.status === "pending" ? (
            <>
              <div className="flex flex-col gap-2 pt-2">
                <Link href="/transactions">
                  <Button fullWidth>Voir ma demande</Button>
                </Link>
                <Button
                  variant="secondary"
                  fullWidth
                  disabled={contactingSeller}
                  onClick={contactSellerAfterPurchase}
                >
                  {contactingSeller ? "Ouverture..." : "Contacter le vendeur"}
                </Button>
                <Link href="/">
                  <Button variant="outline" fullWidth>Retour au feed</Button>
                </Link>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <Link href={`/transactions?review=${transaction.id}`}>
                <Button fullWidth>Laisser un avis / Voir ma transaction</Button>
              </Link>
              <Link href="/notifications">
                <Button variant="secondary" fullWidth>Voir mon activité</Button>
              </Link>
              <Link href="/">
                <Button variant="outline" fullWidth>Retour au feed</Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
