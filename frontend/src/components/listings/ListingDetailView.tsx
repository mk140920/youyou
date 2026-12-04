"use client";

import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { SellerBadge } from "@/components/layout/Header";
import { SellerTrustSnippet } from "@/components/seller/SellerTrustSnippet";
import { ShareListingButton } from "@/components/listings/ShareListingButton";
import { ListingDiscoverySection } from "@/components/listings/ListingDiscoverySection";
import { SoldListingBanner } from "@/components/listings/SoldListingBanner";
import { ListingSellerBadges } from "@/components/listings/ListingSellerBadges";
import { ListingStickyActions } from "@/components/listings/ListingStickyActions";
import { PendingPurchaseNotice } from "@/components/listings/PendingPurchaseNotice";
import { ReportListingButton } from "@/components/listings/ReportListingButton";
import { ApiErrorState } from "@/components/ui/ApiErrorState";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { MediaImage } from "@/components/ui/MediaImage";
import { PriceTag } from "@/components/ui/PriceTag";
import { apiFetch, ApiError, getApiErrorMessage } from "@/lib/api";
import { loginPath } from "@/lib/auth-redirect";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import { CATEGORIES, CITIES, CONDITIONS, DELIVERY_MODES, SIZES, labelFor } from "@/lib/constants";
import type { Listing } from "@/lib/types";

export function ListingDetailView() {
  const params = useParams();
  const id = params.id as string;
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [listing, setListing] = useState<Listing | null>(null);
  const [listingLoading, setListingLoading] = useState(true);
  const [listingError, setListingError] = useState<"not_found" | "network" | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [error, setError] = useState("");

  const isOwner = user?.id === listing?.seller.id;
  const hasPendingPurchase = Boolean(listing?.buyer_pending_transaction_id);

  useEffect(() => {
    setListingLoading(true);
    setListingError(null);
    apiFetch<Listing>(`/listings/${id}/`)
      .then((data) => {
        setListing(data);
        setFavorited(Boolean(data.is_favorited));
      })
      .catch((err) => {
        setListing(null);
        setListingError(err instanceof ApiError && err.status === 404 ? "not_found" : "network");
      })
      .finally(() => setListingLoading(false));
  }, [id]);

  async function toggleFavorite() {
    if (!user) {
      router.push(loginPath(`/annonces/${id}`));
      return;
    }
    setFavoriteLoading(true);
    try {
      const res = await apiFetch<{ favorited: boolean }>(`/listings/${id}/favorite/`, { method: "POST" });
      setFavorited(res.favorited);
      await refreshUser();
    } catch (err) {
      toast(getApiErrorMessage(err, "Impossible de mettre à jour les favoris."), "error");
    } finally {
      setFavoriteLoading(false);
    }
  }

  async function contactSeller() {
    if (!user) {
      router.push(loginPath(`/annonces/${id}`));
      return;
    }
    if (!message.trim()) {
      setError("Écris un message avant d'envoyer.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const conv = await apiFetch<{ id: number }>("/messages/start/", {
        method: "POST",
        body: JSON.stringify({ listing_id: Number(id), message: message.trim() }),
      });
      router.push(`/messages/${conv.id}`);
    } catch (err) {
      setError(getApiErrorMessage(err, "Impossible d'envoyer le message."));
    } finally {
      setSending(false);
    }
  }

  if (listingLoading) {
    return <div className="py-20 text-center text-encre/50">Chargement de l&apos;annonce...</div>;
  }

  if (listingError === "not_found") {
    notFound();
  }

  if (listingError === "network" || !listing) {
    return (
      <ApiErrorState
        onRetry={() => {
          setListingLoading(true);
          setListingError(null);
          apiFetch<Listing>(`/listings/${id}/`)
            .then((data) => {
              setListing(data);
              setFavorited(Boolean(data.is_favorited));
            })
            .catch((err) => {
              setListing(null);
              setListingError(err instanceof ApiError && err.status === 404 ? "not_found" : "network");
            })
            .finally(() => setListingLoading(false));
        }}
      />
    );
  }

  const images = listing.images?.length
    ? listing.images.map((img) => img.image)
    : listing.primary_image
      ? [listing.primary_image]
      : [];

  if (listing.status === "archived" && !isOwner) {
    notFound();
  }

  return (
    <div className="space-y-8 pb-24 md:pb-0">
      <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-encre/5">
          {images[activeImage] ? (
            <MediaImage src={images[activeImage]} alt={listing.title} fill className="object-cover" priority />
          ) : (
            <div className="flex h-full items-center justify-center text-6xl">👗</div>
          )}
          {!isOwner && listing.status === "active" && (
            <button
              type="button"
              onClick={toggleFavorite}
              disabled={favoriteLoading}
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-xl shadow-md"
            >
              {favorited ? "❤️" : "🤍"}
            </button>
          )}
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {images.map((src, idx) => (
              <button
                key={src}
                type="button"
                onClick={() => setActiveImage(idx)}
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-2 ${activeImage === idx ? "ring-terracotta" : "ring-transparent"}`}
              >
                <MediaImage src={src} alt="" fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          <Badge variant="category">{labelFor(CATEGORIES, listing.category)}</Badge>
          <Badge>{labelFor(CITIES, listing.city)}</Badge>
          {listing.is_featured && listing.status === "active" && (
            <Badge variant="premium">⭐ Coup de cœur</Badge>
          )}
          <Badge>{labelFor(CONDITIONS, listing.condition)}</Badge>
          <Link href={`/vendeur/${listing.seller.username}?size=${listing.size}`}>
            <Badge variant="category">Taille {labelFor(SIZES, listing.size)} · boutique</Badge>
          </Link>
          {listing.views_count != null && listing.views_count > 0 && (
            <Badge>{listing.views_count} vues</Badge>
          )}
        </div>

        <h1 className="font-display text-3xl font-bold leading-tight">{listing.title}</h1>
        <div className="flex flex-wrap items-center gap-3">
          <PriceTag amount={listing.price} size="lg" />
          <ShareListingButton listingId={listing.id} title={listing.title} price={listing.price} />
        </div>

        {listing.description && (
          <p className="text-sm leading-relaxed text-encre/80">{listing.description}</p>
        )}

        <div className="rounded-xl bg-ivoire p-4 text-sm">
          <p className="font-semibold">Mode de remise</p>
          <p className="text-encre/70">{labelFor(DELIVERY_MODES, listing.delivery_mode)}</p>
        </div>

        <div className="rounded-2xl bg-white p-4 ring-1 ring-encre/8">
          <p className="mb-2 text-sm font-semibold text-encre/60">Vendeur</p>
          <Link href={`/vendeur/${listing.seller.username}`} className="block hover:opacity-80">
            <SellerBadge user={listing.seller} />
          </Link>
          <ListingSellerBadges seller={listing.seller} />
          <SellerTrustSnippet username={listing.seller.username} />
        </div>

        {isOwner && listing.status === "active" && (
          <div className="flex flex-wrap gap-2">
            <Link href={`/annonces/${listing.id}/modifier`}>
              <Button variant="outline">Modifier l&apos;annonce</Button>
            </Link>
            <Link href="/transactions">
              <Button variant="ghost">Mes transactions</Button>
            </Link>
          </div>
        )}

        {!isOwner && listing.status === "active" && hasPendingPurchase && (
          <PendingPurchaseNotice />
        )}

        {!isOwner && listing.status === "active" && !hasPendingPurchase && (
          <div className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-encre/8">
            <Input
              label="Message au vendeur (négociation, questions...)"
              placeholder="Salut ! C'est encore dispo ? Je peux venir à Treichville..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button variant="secondary" onClick={contactSeller} disabled={sending} fullWidth>
                {sending ? "Envoi..." : "Contacter / Négocier"}
              </Button>
              <Button
                fullWidth
                className="hidden sm:flex sm:flex-1"
                onClick={() => {
                  if (!user) {
                    router.push(loginPath(`/acheter/${listing.id}`));
                    return;
                  }
                  router.push(`/acheter/${listing.id}`);
                }}
              >
                Acheter
              </Button>
            </div>
          </div>
        )}

        {listing.status === "sold" && <SoldListingBanner listing={listing} />}

        {listing.status === "archived" && isOwner && (
          <div className="rounded-xl bg-encre/5 p-4 text-center text-encre/60">
            Annonce archivée — visible seulement par toi.
          </div>
        )}

        {!isOwner && listing.status === "active" && (
          <ReportListingButton listingId={listing.id} />
        )}
      </div>
      </div>

      {listing.status !== "archived" && (
        <ListingDiscoverySection listing={listing} />
      )}

      {!isOwner && listing.status === "active" && (
        <ListingStickyActions
          listing={listing}
          onContact={contactSeller}
          contacting={sending}
          hasPendingPurchase={hasPendingPurchase}
        />
      )}
    </div>
  );
}
