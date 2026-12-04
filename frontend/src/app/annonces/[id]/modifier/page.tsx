"use client";

import imageCompression from "browser-image-compression";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { PromoteListingPanel } from "@/components/listings/PromoteListingPanel";
import { AuthGate } from "@/components/auth/AuthGate";
import { ApiErrorState } from "@/components/ui/ApiErrorState";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { MediaImage } from "@/components/ui/MediaImage";
import { PriceTag } from "@/components/ui/PriceTag";
import { apiFetch, getApiFieldErrors, getApiErrorMessage, ApiError } from "@/lib/api";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { useToast } from "@/lib/toast";
import { CATEGORIES, CITIES, CONDITIONS, DELIVERY_MODES, SIZES } from "@/lib/constants";
import type { Listing } from "@/lib/types";

export default function EditListingPage() {
  return (
    <AuthGate loadingLabel="Chargement de l&apos;édition...">
      <EditListingContent />
    </AuthGate>
  );
}

function EditListingContent() {
  const params = useParams();
  const id = params.id as string;
  const { user } = useRequireAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    size: "m",
    category: "haut",
    condition: "bon",
    city: "abidjan",
    delivery_mode: "in_person",
  });
  const [listing, setListing] = useState<Listing | null>(null);
  const [listingLoading, setListingLoading] = useState(true);
  const [listingError, setListingError] = useState<"not_found" | "network" | "forbidden" | null>(null);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadListing = useCallback(async () => {
    if (!user) return;
    setListingLoading(true);
    setListingError(null);
    try {
      const data = await apiFetch<Listing>(`/listings/${id}/`);
      if (data.seller.id !== user.id) {
        setListingError("forbidden");
        setListing(null);
        return;
      }
      setListing(data);
      setForm({
        title: data.title,
        description: data.description || "",
        price: String(data.price),
        size: data.size,
        category: data.category,
        condition: data.condition,
        city: data.city,
        delivery_mode: data.delivery_mode,
      });
    } catch (err) {
      setListing(null);
      if (err instanceof ApiError && err.status === 404) {
        setListingError("not_found");
      } else {
        setListingError("network");
      }
    } finally {
      setListingLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    if (user) loadListing();
  }, [user, loadListing]);

  async function handleNewImages(e: React.ChangeEvent<HTMLInputElement>) {
    if (!listing) return;
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const currentCount = listing.images?.length || 0;
    const remaining = 8 - currentCount;
    if (remaining <= 0) {
      setError("Maximum 8 photos par annonce.");
      return;
    }

    const compressed: File[] = [];
    const urls: string[] = [];

    for (const file of files.slice(0, remaining)) {
      const result = await imageCompression(file, {
        maxSizeMB: 0.8,
        maxWidthOrHeight: 1200,
        useWebWorker: true,
      });
      compressed.push(result);
      urls.push(URL.createObjectURL(result));
    }

    setNewImages(compressed);
    setNewPreviews(urls);
    setError("");
  }

  async function uploadPhotos() {
    if (!newImages.length) return;
    setUploadingPhotos(true);
    setError("");
    try {
      const body = new FormData();
      newImages.forEach((img) => body.append("images", img));
      const updated = await apiFetch<Listing>(`/listings/${id}/images/`, { method: "POST", body });
      setListing(updated);
      setNewImages([]);
      setNewPreviews([]);
      toast("Photos ajoutées !", "success");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setUploadingPhotos(false);
    }
  }

  async function deletePhoto(imageId: number) {
    if (!confirm("Supprimer cette photo ?")) return;
    setDeletingId(imageId);
    setError("");
    try {
      const updated = await apiFetch<Listing>(`/listings/${id}/images/${imageId}/`, { method: "DELETE" });
      setListing(updated);
      toast("Photo supprimée.", "success");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setFieldErrors({});
    try {
      await apiFetch(`/listings/${id}/update/`, {
        method: "PATCH",
        body: JSON.stringify({ ...form, price: Number(form.price) }),
      });
      toast("Annonce mise à jour !", "success");
      router.push(`/annonces/${id}`);
    } catch (err) {
      const fields = getApiFieldErrors(err);
      if (Object.keys(fields).length > 0) {
        setFieldErrors(fields);
      }
      setError(getApiErrorMessage(err, "Erreur lors de la mise à jour."));
      toast(getApiErrorMessage(err, "Mise à jour impossible."), "error");
    } finally {
      setSaving(false);
    }
  }

  async function archiveListing() {
    if (!confirm("Archiver cette annonce ? Elle ne sera plus visible dans le feed.")) return;
    setArchiving(true);
    try {
      await apiFetch(`/listings/${id}/archive/`, { method: "POST" });
      router.push("/profil");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setArchiving(false);
    }
  }

  useEffect(() => {
    if (listingError === "forbidden") {
      router.push(`/annonces/${id}`);
    }
  }, [listingError, id, router]);

  if (!user) {
    return null;
  }

  if (listingLoading) {
    return <div className="py-20 text-center text-encre/50">Chargement de l&apos;annonce...</div>;
  }

  if (listingError === "forbidden") {
    return <div className="py-20 text-center text-encre/50">Redirection...</div>;
  }

  if (listingError === "not_found") {
    return (
      <ApiErrorState
        emoji="👗"
        title="Annonce introuvable"
        message="Cette annonce n'existe plus ou a été retirée."
        action={
          <Button className="mt-4" variant="outline" onClick={() => router.push("/profil")}>
            Retour au profil
          </Button>
        }
      />
    );
  }

  if (listingError === "network") {
    return <ApiErrorState onRetry={loadListing} message="Impossible de charger l'annonce." />;
  }

  if (!listing) {
    return null;
  }

  const photos = listing.images || [];

  if (listing.status === "sold") {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-encre/8">
          <p className="text-4xl">✨</p>
          <h1 className="mt-4 font-display text-xl font-bold">Annonce vendue</h1>
          <p className="mt-2 text-sm text-encre/60">
            {listing.title} — cette pièce a trouvé preneur. Tu ne peux plus la modifier.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button onClick={() => router.push(`/annonces/${id}`)}>Voir la fiche</Button>
            <Button variant="outline" onClick={() => router.push("/transactions?tab=seller")}>
              Mes ventes
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-2xl bg-white p-6 ring-1 ring-encre/8 md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Modifier l&apos;annonce</h1>
            <p className="mt-1 text-sm text-encre/60">Mets à jour les infos et les photos de ta pièce.</p>
          </div>
          {listing.primary_image && (
            <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl">
              <MediaImage src={listing.primary_image} alt="" fill className="object-cover" />
            </div>
          )}
        </div>

        <div className="mt-6 rounded-xl bg-ivoire p-4">
          <p className="text-sm font-semibold">Photos ({photos.length}/8)</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {photos.map((photo) => (
              <div key={photo.id} className="relative h-20 w-16 overflow-hidden rounded-xl ring-1 ring-encre/10">
                <MediaImage src={photo.image} alt="" fill className="object-cover" />
                <button
                  type="button"
                  onClick={() => deletePhoto(photo.id)}
                  disabled={deletingId === photo.id || photos.length <= 1}
                  className="absolute right-1 top-1 rounded-full bg-black/60 px-1.5 py-0.5 text-xs text-white disabled:opacity-40"
                  title={photos.length <= 1 ? "Il faut au moins une photo" : "Supprimer"}
                >
                  {deletingId === photo.id ? "…" : "×"}
                </button>
              </div>
            ))}
          </div>

          {photos.length < 8 && (
            <div className="mt-4 space-y-3">
              <label className="block text-sm font-medium text-encre/80">
                Ajouter des photos
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleNewImages}
                  className="mt-1.5 block w-full text-sm text-encre/70 file:mr-3 file:rounded-lg file:border-0 file:bg-terracotta file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
                />
              </label>
              {newPreviews.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {newPreviews.map((src) => (
                    <div key={src} className="relative h-16 w-14 overflow-hidden rounded-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
              {newImages.length > 0 && (
                <Button type="button" variant="secondary" onClick={uploadPhotos} disabled={uploadingPhotos}>
                  {uploadingPhotos ? "Envoi..." : `Ajouter ${newImages.length} photo(s)`}
                </Button>
              )}
            </div>
          )}
        </div>

        {listing.status === "active" && (
          <div className="mt-6">
            <PromoteListingPanel
              listing={listing}
              onPromoted={(updated) => setListing(updated)}
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label="Titre"
            value={form.title}
            onChange={(e) => {
              setForm({ ...form, title: e.target.value });
              setFieldErrors((prev) => {
                const next = { ...prev };
                delete next.title;
                return next;
              });
            }}
            error={fieldErrors.title}
            required
          />
          <div>
            <label className="text-sm font-medium text-encre/80">Description</label>
            <textarea
              className="mt-1.5 w-full rounded-xl border border-encre/15 px-4 py-3 text-sm outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <PriceTag amount={Number(form.price) || 0} />
          <Input
            label="Prix (FCFA)"
            type="number"
            min={500}
            value={form.price}
            onChange={(e) => {
              setForm({ ...form, price: e.target.value });
              setFieldErrors((prev) => {
                const next = { ...prev };
                delete next.price;
                return next;
              });
            }}
            error={fieldErrors.price}
            required
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Select label="Catégorie" options={CATEGORIES} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <Select label="Taille" options={SIZES} value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} />
            <Select label="État" options={CONDITIONS} value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} />
            <Select label="Ville" options={CITIES} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <Select label="Mode de remise" options={DELIVERY_MODES} value={form.delivery_mode} onChange={(e) => setForm({ ...form, delivery_mode: e.target.value })} />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="submit" disabled={saving} fullWidth>
              {saving ? "Enregistrement..." : "Enregistrer"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push(`/annonces/${id}`)} fullWidth>
              Annuler
            </Button>
          </div>
        </form>

        <div className="mt-8 border-t border-encre/10 pt-6">
          <Button variant="ghost" onClick={archiveListing} disabled={archiving} className="text-red-600 hover:bg-red-50">
            {archiving ? "Archivage..." : "Archiver l'annonce"}
          </Button>
        </div>
      </div>
    </div>
  );
}
