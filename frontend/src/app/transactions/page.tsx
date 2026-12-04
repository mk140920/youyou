"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

import { AuthGate } from "@/components/auth/AuthGate";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { TransactionMessageLink } from "@/components/transactions/TransactionMessageLink";
import { ApiErrorState } from "@/components/ui/ApiErrorState";
import { TransactionRowSkeleton } from "@/components/ui/Skeleton";
import { MediaImage } from "@/components/ui/MediaImage";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PriceTag } from "@/components/ui/PriceTag";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { PAYMENT_METHODS, labelFor } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import { triggerPendingPurchasesRefresh } from "@/lib/pending-purchases-events";
import { triggerPendingSalesRefresh } from "@/lib/pending-sales-events";
import { replaceUrlIfChanged } from "@/lib/replace-url-if-changed";
import { useToast } from "@/lib/toast";
import type { PaginatedResponse, Review, Transaction } from "@/lib/types";

const STATUS_LABELS: Record<string, { label: string; variant: "default" | "verified" | "premium" }> = {
  pending: { label: "En attente", variant: "default" },
  processing: { label: "En cours", variant: "premium" },
  completed: { label: "Terminée", variant: "verified" },
  cancelled: { label: "Annulée", variant: "default" },
  failed: { label: "Échouée", variant: "default" },
};

function TransactionReviewBlock({
  txn,
  userId,
  onReviewed,
  autoOpen = false,
}: {
  txn: Transaction;
  userId: number;
  onReviewed: () => void;
  autoOpen?: boolean;
}) {
  const [canReview, setCanReview] = useState(false);
  const [hasReview, setHasReview] = useState(false);
  const [showForm, setShowForm] = useState(autoOpen);

  useEffect(() => {
    if (txn.buyer.id !== userId || txn.status !== "completed") return;
    apiFetch<{ can_review: boolean; has_review: boolean }>(`/reviews/transaction/${txn.id}/`)
      .then((data) => {
        setCanReview(data.can_review);
        setHasReview(data.has_review);
        if (autoOpen && data.can_review && !data.has_review) setShowForm(true);
      })
      .catch(() => undefined);
  }, [txn.id, txn.buyer.id, txn.status, userId, autoOpen]);

  if (txn.buyer.id !== userId || txn.status !== "completed") return null;
  if (hasReview) {
    return <p className="mt-2 text-xs text-vert-wax">✓ Avis laissé — merci !</p>;
  }
  if (!canReview) return null;

  if (showForm) {
    return (
      <ReviewForm
        transactionId={txn.id}
        onSuccess={() => {
          setHasReview(true);
          setShowForm(false);
          onReviewed();
        }}
      />
    );
  }

  return (
    <Button variant="outline" className="mt-3" onClick={() => setShowForm(true)}>
      Laisser un avis au vendeur
    </Button>
  );
}

function parseTab(value: string | null, userType?: string): "all" | "buyer" | "seller" {
  if (value === "buyer" || value === "seller" || value === "all") return value;
  if (userType === "vendeur_pro") return "seller";
  return "all";
}

function TransactionsContent() {
  const { user, loading } = useRequireAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const reviewTarget = searchParams.get("review");
  const txnTarget = searchParams.get("txn");
  const tabParam = searchParams.get("tab");
  const { toast } = useToast();
  const [tab, setTab] = useState<"all" | "buyer" | "seller">(() => parseTab(tabParam, user?.user_type));
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [nextUrl, setNextUrl] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [actionId, setActionId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const rowRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const loadTransactions = useCallback(async () => {
    setFetchError(false);
    setFetching(true);
    try {
      const roleQuery = tab === "all" ? "" : `?role=${tab}`;
      const data = await apiFetch<PaginatedResponse<Transaction>>(`/payments/${roleQuery}`);
      setTransactions(data.results);
      setNextUrl(data.next);
    } catch {
      setTransactions([]);
      setNextUrl(null);
      setFetchError(true);
    } finally {
      setFetching(false);
    }
  }, [tab]);

  const loadMore = useCallback(async () => {
    if (!nextUrl || loadingMore) return;
    setLoadingMore(true);
    try {
      const path = nextUrl.replace(/^https?:\/\/[^/]+/, "").replace("/api/v1", "");
      const data = await apiFetch<PaginatedResponse<Transaction>>(path);
      setTransactions((prev) => [...prev, ...data.results]);
      setNextUrl(data.next);
    } finally {
      setLoadingMore(false);
    }
  }, [nextUrl, loadingMore]);

  useEffect(() => {
    if (user) loadTransactions();
  }, [user, loadTransactions]);

  useEffect(() => {
    setTab(parseTab(tabParam, user?.user_type));
  }, [tabParam, user?.user_type]);

  function changeTab(next: "all" | "buyer" | "seller") {
    setTab(next);
    const params = new URLSearchParams(searchParams.toString());
    if (next === "all") {
      params.delete("tab");
    } else {
      params.set("tab", next);
    }
    const qs = params.toString();
    replaceUrlIfChanged(router, "/transactions", searchParams.toString(), qs ? `/transactions?${qs}` : "/transactions");
  }

  useEffect(() => {
    if (!reviewTarget || !user || transactions.length === 0) return;
    const id = Number(reviewTarget);
    const txn = transactions.find((t) => t.id === id);
    if (txn && txn.buyer.id === user.id && tab !== "buyer") {
      changeTab("buyer");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reviewTarget, transactions, user]);

  useEffect(() => {
    if (!txnTarget || !user || transactions.length === 0) return;
    const id = Number(txnTarget);
    const txn = transactions.find((t) => t.id === id);
    if (!txn) return;
    const expectedTab = txn.buyer.id === user.id ? "buyer" : txn.seller.id === user.id ? "seller" : null;
    if (expectedTab && tab !== expectedTab) {
      changeTab(expectedTab);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [txnTarget, transactions, user]);

  useEffect(() => {
    if (!reviewTarget || transactions.length === 0) return;
    const id = Number(reviewTarget);
    const el = rowRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-2", "ring-or-wax");
    }
  }, [reviewTarget, transactions]);

  useEffect(() => {
    if (!txnTarget || transactions.length === 0) return;
    const id = Number(txnTarget);
    const el = rowRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-2", "ring-terracotta");
    }
  }, [txnTarget, transactions]);

  async function confirmSale(txnId: number) {
    setActionId(txnId);
    setError("");
    try {
      await apiFetch(`/payments/${txnId}/confirm/`, {
        method: "POST",
        body: JSON.stringify({ action: "confirm" }),
      });
      await loadTransactions();
      triggerPendingSalesRefresh();
      triggerPendingPurchasesRefresh();
      toast("Vente confirmée !", "success");
    } catch (err) {
      setError(getApiErrorMessage(err));
      toast(getApiErrorMessage(err), "error");
    } finally {
      setActionId(null);
    }
  }

  async function cancelTransaction(txnId: number) {
    if (!window.confirm("Annuler cette demande d'achat ?")) return;
    setActionId(txnId);
    setError("");
    try {
      await apiFetch(`/payments/${txnId}/confirm/`, {
        method: "POST",
        body: JSON.stringify({ action: "cancel" }),
      });
      await loadTransactions();
      triggerPendingSalesRefresh();
      triggerPendingPurchasesRefresh();
      toast("Demande annulée.", "success");
    } catch (err) {
      setError(getApiErrorMessage(err));
      toast(getApiErrorMessage(err), "error");
    } finally {
      setActionId(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <TransactionRowSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Mes transactions</h1>
        <p className="mt-1 text-sm text-encre/60">Achats, ventes et remises en main propre.</p>
      </div>

      {txnTarget && (
        <div className="rounded-xl bg-terracotta/10 px-4 py-3 text-sm text-encre/80">
          <span className="font-semibold text-terracotta">Transaction ciblée</span>
          {" — "}
          La demande est surlignée ci-dessous.
        </div>
      )}

      {reviewTarget && (
        <div className="rounded-xl bg-or-wax/15 px-4 py-3 text-sm text-encre/80">
          <span className="font-semibold text-or-wax">Avis en attente</span>
          {" — "}
          La transaction est surlignée ci-dessous. Laisse ton avis pour aider la communauté YOUGOU.
        </div>
      )}

      <div className="flex gap-2">
        {([
          ["all", "Tout"],
          ["buyer", "Mes achats"],
          ["seller", "Mes ventes"],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => changeTab(key)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === key ? "bg-terracotta text-white" : "bg-white text-encre/70 ring-1 ring-encre/10"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {fetching ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <TransactionRowSkeleton key={i} />
          ))}
        </div>
      ) : fetchError ? (
        <ApiErrorState onRetry={loadTransactions} />
      ) : transactions.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-encre/8">
          <p className="text-encre/60">Aucune transaction pour l&apos;instant.</p>
          <Link href="/" className="mt-3 inline-block text-sm font-semibold text-terracotta hover:underline">
            Explorer le feed →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((txn) => {
            const status = STATUS_LABELS[txn.status] || STATUS_LABELS.pending;
            const isSeller = txn.seller.id === user.id;
            const isBuyer = txn.buyer.id === user.id;
            const canRefuse =
              isSeller &&
              txn.status === "pending" &&
              txn.payment_method === "in_person";
            const canConfirm = canRefuse;
            const canCancel =
              isBuyer &&
              txn.status === "pending" &&
              txn.payment_method === "in_person";
            const highlightReview = reviewTarget === String(txn.id);
            const highlightTxn = txnTarget === String(txn.id);

            return (
              <div
                key={txn.id}
                ref={(el) => {
                  rowRefs.current[txn.id] = el;
                }}
                className={`rounded-2xl bg-white p-4 ring-1 ring-encre/8 transition ${
                  highlightTxn ? "ring-2 ring-terracotta" : highlightReview ? "ring-2 ring-or-wax" : ""
                }`}
              >
                <div className="flex gap-4">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-encre/5">
                    {txn.listing.primary_image ? (
                      <MediaImage src={txn.listing.primary_image} alt={txn.listing.title} fill className="object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center">👗</div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/annonces/${txn.listing.id}`} className="font-semibold hover:text-terracotta">
                        {txn.listing.title}
                      </Link>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-encre/60">
                      {isSeller ? `Acheteur : ${txn.buyer.display_name}` : `Vendeur : ${txn.seller.display_name}`}
                    </p>
                    <p className="mt-1 text-xs text-encre/50">
                      {labelFor(PAYMENT_METHODS, txn.payment_method)} · {formatDate(txn.created_at)}
                    </p>
                    {txn.meeting_note && (
                      <p className="mt-2 rounded-lg bg-ivoire p-2 text-xs text-encre/70">{txn.meeting_note}</p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <PriceTag amount={txn.amount} size="sm" />
                      {txn.commission > 0 && isSeller && (
                        <span className="text-xs text-encre/50">
                          Commission : {formatPrice(txn.commission)} FCFA · Net : {formatPrice(txn.seller_amount)} FCFA
                        </span>
                      )}
                    </div>
                    {canConfirm && (
                      <Button
                        variant="secondary"
                        className="mt-3"
                        disabled={actionId === txn.id}
                        onClick={() => confirmSale(txn.id)}
                      >
                        {actionId === txn.id ? "Confirmation..." : "Confirmer la remise en main propre"}
                      </Button>
                    )}
                    {canRefuse && (
                      <Button
                        variant="outline"
                        className="mt-3"
                        disabled={actionId === txn.id}
                        onClick={() => cancelTransaction(txn.id)}
                      >
                        {actionId === txn.id ? "..." : "Refuser la demande"}
                      </Button>
                    )}
                    {canCancel && (
                      <Button
                        variant="outline"
                        className="mt-3"
                        disabled={actionId === txn.id}
                        onClick={() => cancelTransaction(txn.id)}
                      >
                        {actionId === txn.id ? "Annulation..." : "Annuler la demande"}
                      </Button>
                    )}
                    {(txn.status === "pending" || txn.status === "processing" || txn.status === "completed") && (
                      <TransactionMessageLink
                        listingId={txn.listing.id}
                        isBuyer={isBuyer}
                        isSeller={isSeller}
                      />
                    )}
                    <TransactionReviewBlock
                      txn={txn}
                      userId={user.id}
                      autoOpen={highlightReview}
                      onReviewed={() => toast("Avis publié !", "success")}
                    />
                  </div>
                </div>
              </div>
            );
          })}
          {nextUrl && (
            <div className="flex justify-center pt-2">
              <Button variant="outline" onClick={loadMore} disabled={loadingMore}>
                {loadingMore ? "Chargement..." : "Voir plus de transactions"}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <AuthGate loadingLabel="Chargement de tes transactions...">
      <Suspense fallback={<TransactionRowSkeleton />}>
        <TransactionsContent />
      </Suspense>
    </AuthGate>
  );
}
