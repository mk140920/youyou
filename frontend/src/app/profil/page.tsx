"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ListingGrid } from "@/components/listings/ListingGrid";
import { ProfileActiveListings } from "@/components/listings/ProfileActiveListings";
import { PromotionHistoryPanel } from "@/components/listings/PromotionHistoryPanel";
import { ReviewList } from "@/components/reviews/ReviewList";
import { SellerStatsPanel } from "@/components/seller/SellerStatsPanel";
import { PendingSalesPanel } from "@/components/seller/PendingSalesPanel";
import { BecomeSellerPanel } from "@/components/seller/BecomeSellerPanel";
import { PendingPurchasesPanel } from "@/components/transactions/PendingPurchasesPanel";
import { AuthGate } from "@/components/auth/AuthGate";
import { SellerBadge } from "@/components/layout/Header";
import { ApiErrorState } from "@/components/ui/ApiErrorState";
import { Badge } from "@/components/ui/Badge";
import { MediaImage } from "@/components/ui/MediaImage";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { CITIES, labelFor } from "@/lib/constants";
import { useToast } from "@/lib/toast";
import type { Listing, Review, SellerStats, User, PaginatedResponse } from "@/lib/types";

const LISTING_TABS = [
  { value: "active", label: "Actives" },
  { value: "sold", label: "Vendues" },
  { value: "archived", label: "Archivées" },
] as const;

export default function ProfilePage() {
  return (
    <AuthGate loadingLabel="Chargement de ton profil...">
      <ProfileContent />
    </AuthGate>
  );
}

function ProfileContent() {
  const { user, logout, refreshUser } = useRequireAuth();
  const { toast } = useToast();
  const [listings, setListings] = useState<Listing[]>([]);
  const [listingsNext, setListingsNext] = useState<string | null>(null);
  const [loadingListings, setLoadingListings] = useState(false);
  const [listingsError, setListingsError] = useState(false);
  const [loadingMoreListings, setLoadingMoreListings] = useState(false);
  const [stats, setStats] = useState<SellerStats | null>(null);
  const [statsError, setStatsError] = useState(false);
  const [listingTab, setListingTab] = useState<(typeof LISTING_TABS)[number]["value"]>("active");
  const [promotionRefreshKey, setPromotionRefreshKey] = useState(0);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [form, setForm] = useState({ first_name: "", last_name: "", bio: "", city: "abidjan" });

  useEffect(() => {
    if (user) {
      setForm({
        first_name: user.first_name,
        last_name: user.last_name,
        bio: user.bio,
        city: user.city,
      });
    }
  }, [user]);

  const loadListings = useCallback(async () => {
    if (!user) return;
    setListingsError(false);
    setLoadingListings(true);
    try {
      const data = await apiFetch<PaginatedResponse<Listing>>(`/listings/seller/${user.username}/?status=${listingTab}`);
      setListings(data.results);
      setListingsNext(data.next);
    } catch {
      setListings([]);
      setListingsNext(null);
      setListingsError(true);
    } finally {
      setLoadingListings(false);
    }
  }, [user, listingTab]);

  const loadStats = useCallback(async () => {
    if (!user) return;
    setStatsError(false);
    try {
      const data = await apiFetch<SellerStats>(`/users/profiles/${user.username}/stats/`);
      setStats(data);
    } catch {
      setStats(null);
      setStatsError(true);
    }
  }, [user]);

  const loadReviews = useCallback(async () => {
    if (!user || user.user_type !== "vendeur_pro") {
      setReviews([]);
      return;
    }
    setReviewsLoading(true);
    try {
      const data = await apiFetch<Review[]>(`/reviews/seller/${user.username}/`);
      setReviews(data);
    } catch {
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    loadListings();
    loadStats();
    loadReviews();
  }, [user, loadListings, loadStats, loadReviews]);

  async function loadMoreListings() {
    if (!listingsNext || loadingMoreListings) return;
    setLoadingMoreListings(true);
    try {
      const path = listingsNext.replace(/^https?:\/\/[^/]+/, "").replace("/api/v1", "");
      const data = await apiFetch<PaginatedResponse<Listing>>(path);
      setListings((prev) => [...prev, ...data.results]);
      setListingsNext(data.next);
    } finally {
      setLoadingMoreListings(false);
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await apiFetch<User>("/users/me/", { method: "PATCH", body: JSON.stringify(form) });
      await refreshUser();
      toast("Profil mis à jour", "success");
    } catch (err) {
      toast(getApiErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  async function uploadAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setAvatarUploading(true);
    const body = new FormData();
    body.append("avatar", file);
    try {
      await apiFetch<User>("/users/me/", { method: "PATCH", body });
      await refreshUser();
      toast("Photo de profil mise à jour", "success");
    } catch (err) {
      toast(getApiErrorMessage(err), "error");
    } finally {
      setAvatarUploading(false);
    }
  }

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-8">
      {!user.onboarding_completed && (
        <div className="rounded-2xl bg-or-wax/15 px-4 py-3 text-sm ring-1 ring-or-wax/20">
          <p className="font-semibold text-or-wax">Profil incomplet</p>
          <p className="mt-1 text-encre/70">Quelques étapes pour briller sur YOUGOU.</p>
          <Link href="/bienvenue" className="mt-2 inline-block font-semibold text-terracotta hover:underline">
            Compléter mon onboarding →
          </Link>
        </div>
      )}

      <section className="rounded-2xl bg-white p-6 ring-1 ring-encre/8">
        <div className="flex items-start gap-4">
          <label className="relative h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-2xl bg-terracotta/10">
            {user.avatar ? (
              <MediaImage src={user.avatar} alt={user.display_name} fill className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-3xl">👤</div>
            )}
            <input type="file" accept="image/*" className="hidden" onChange={uploadAvatar} disabled={avatarUploading} />
            <span className="absolute inset-x-0 bottom-0 bg-encre/60 py-0.5 text-center text-[10px] text-white">
              {avatarUploading ? "..." : "Photo"}
            </span>
          </label>
          <div className="flex-1">
            <SellerBadge user={user} />
            <p className="mt-1 text-sm text-encre/60">@{user.username} · {labelFor(CITIES, user.city)}</p>
            {user.email && <p className="mt-1 text-xs text-encre/50">{user.email}</p>}
            {user.bio && <p className="mt-2 text-sm">{user.bio}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant={user.user_type === "vendeur_pro" ? "premium" : "default"}>
                {user.user_type === "vendeur_pro" ? "Vendeur pro" : "Particulier"}
              </Badge>
              <Link href={`/vendeur/${user.username}`} className="text-sm font-semibold text-terracotta hover:underline">
                Voir profil public →
              </Link>
              <Link
                href={user.user_type === "vendeur_pro" ? "/transactions?tab=seller" : "/transactions?tab=buyer"}
                className="text-sm font-semibold text-vert-wax hover:underline"
              >
                Transactions →
              </Link>
              <Link href="/favoris" className="text-sm font-semibold text-terracotta hover:underline">
                Favoris →
              </Link>
              <Link href="/notifications" className="text-sm font-semibold text-or-wax hover:underline">
                Activité →
              </Link>
            </div>
          </div>
          <Button variant="ghost" onClick={logout}>
            Déconnexion
          </Button>
        </div>
      </section>

      <BecomeSellerPanel />

      <section className="rounded-2xl bg-white p-6 ring-1 ring-encre/8">
        <h2 className="font-display text-xl font-semibold">Modifier mon profil</h2>
        <form onSubmit={saveProfile} className="mt-4 grid gap-4 md:grid-cols-2">
          <Input label="Prénom" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
          <Input label="Nom" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
          <Select label="Ville" options={CITIES} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <div className="md:col-span-2">
            <label className="text-sm font-medium text-encre/80">Bio</label>
            <textarea
              className="mt-1.5 w-full rounded-xl border border-encre/15 px-4 py-3 text-sm outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>
          <div className="md:col-span-2">
            <Button type="submit" disabled={saving}>{saving ? "Enregistrement..." : "Enregistrer"}</Button>
          </div>
        </form>
      </section>

      {user.user_type === "vendeur_pro" ? <PendingSalesPanel /> : <PendingPurchasesPanel />}

      {user.user_type === "vendeur_pro" && (
        <PromotionHistoryPanel refreshKey={promotionRefreshKey} />
      )}

      {stats && !statsError && (user.user_type === "vendeur_pro" || stats.sales_count > 0) && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold">Mes stats</h2>
          <SellerStatsPanel stats={stats} />
        </section>
      )}

      {user.user_type === "vendeur_pro" && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold">Avis reçus</h2>
            <Link href={`/vendeur/${user.username}`} className="text-sm font-semibold text-terracotta hover:underline">
              Profil public →
            </Link>
          </div>
          {reviewsLoading ? (
            <p className="text-sm text-encre/50">Chargement des avis...</p>
          ) : (
            <ReviewList reviews={reviews} />
          )}
        </section>
      )}

      {statsError && (
        <ApiErrorState onRetry={loadStats} message="Impossible de charger tes statistiques vendeur." />
      )}

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold">Mes annonces</h2>
          {user.user_type === "vendeur_pro" && (
            <Link href="/publier">
              <Button variant="secondary">+ Publier</Button>
            </Link>
          )}
        </div>
        <div className="mb-4 flex gap-2">
          {LISTING_TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setListingTab(t.value)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                listingTab === t.value ? "bg-encre text-white" : "bg-white text-encre/60 ring-1 ring-encre/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {listingsError ? (
          <ApiErrorState onRetry={loadListings} message="Impossible de charger tes annonces." />
        ) : listingTab === "active" ? (
          <ProfileActiveListings
            listings={listings}
            onListingUpdated={(updated) => {
              setListings((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
              if (updated.is_featured) setPromotionRefreshKey((k) => k + 1);
            }}
          />
        ) : (
          <ListingGrid listings={listings} showStatus />
        )}
        {loadingListings && listings.length === 0 && !listingsError && (
          <p className="mt-3 text-center text-sm text-encre/50">Chargement des annonces...</p>
        )}
        {listingsNext && (
          <div className="mt-4 flex justify-center">
            <Button variant="outline" onClick={loadMoreListings} disabled={loadingMoreListings}>
              {loadingMoreListings ? "Chargement..." : "Voir plus d'annonces"}
            </Button>
          </div>
        )}
        {listings.length > 0 && listingTab === "active" && (
          <p className="mt-3 text-xs text-encre/50">
            Astuce : ouvre une annonce pour la modifier ou l&apos;archiver.
          </p>
        )}
      </section>
    </div>
  );
}
