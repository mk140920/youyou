"use client";

import imageCompression from "browser-image-compression";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { AuthGate } from "@/components/auth/AuthGate";
import { BecomeSellerPanel } from "@/components/seller/BecomeSellerPanel";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { apiFetch, getApiFieldErrors, getApiErrorMessage } from "@/lib/api";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { useToast } from "@/lib/toast";
import { CATEGORIES, CITIES, CONDITIONS, DELIVERY_MODES, SIZES } from "@/lib/constants";

export default function PublishPage() {
  return (
    <AuthGate loadingLabel="Chargement de la publication...">
      <PublishContent />
    </AuthGate>
  );
}

function PublishContent() {
  const { user } = useRequireAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleImages(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const compressed: File[] = [];
    const urls: string[] = [];

    for (const file of files.slice(0, 8)) {
      const result = await imageCompression(file, {
        maxSizeMB: 0.8,
        maxWidthOrHeight: 1200,
        useWebWorker: true,
      });
      compressed.push(result);
      urls.push(URL.createObjectURL(result));
    }

    setImages(compressed);
    setPreviews(urls);
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.images;
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!images.length) {
      setFieldErrors({ images: "Ajoute au moins une photo." });
      return;
    }

    setSubmitting(true);
    setError("");
    setFieldErrors({});

    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    images.forEach((img) => body.append("images", img));

    try {
      const listing = await apiFetch<{ id: number }>("/listings/", { method: "POST", body });
      toast("Annonce publiée !", "success");
      router.push(`/annonces/${listing.id}`);
    } catch (err) {
      const fields = getApiFieldErrors(err);
      if (Object.keys(fields).length > 0) {
        setFieldErrors(fields);
      }
      setError(getApiErrorMessage(err, "Erreur lors de la publication. Vérifie les champs."));
      toast(getApiErrorMessage(err, "Publication impossible."), "error");
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) {
    return null;
  }

  if (user.user_type !== "vendeur_pro") {
    return <BecomeSellerPanel variant="page" />;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-2xl bg-white p-6 ring-1 ring-encre/8 md:p-8">
        <h1 className="font-display text-2xl font-bold">Publier une annonce</h1>
        <p className="mt-1 text-sm text-encre/60">Montre ta pépite — photos compressées automatiquement pour le mobile.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-encre/80">Photos (max 8)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImages}
              className={`mt-1.5 w-full rounded-xl border border-dashed bg-ivoire px-4 py-6 text-sm ${
                fieldErrors.images ? "border-red-500" : "border-encre/20"
              }`}
            />
            {fieldErrors.images && <p className="mt-1 text-xs text-red-600">{fieldErrors.images}</p>}
            {previews.length > 0 && (
              <div className="mt-3 grid grid-cols-4 gap-2">
                {previews.map((src, i) => (
                  <div key={src} className="aspect-square overflow-hidden rounded-xl bg-encre/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`Preview ${i + 1}`} className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <Input
            label="Titre"
            value={form.title}
            onChange={(e) => updateField("title", e.target.value)}
            error={fieldErrors.title}
            required
            maxLength={120}
          />
          <div>
            <label className="text-sm font-medium text-encre/80">Description</label>
            <textarea
              className={`mt-1.5 w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20 ${
                fieldErrors.description ? "border-red-500" : "border-encre/15"
              }`}
              rows={4}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
            />
            {fieldErrors.description && <p className="mt-1 text-xs text-red-600">{fieldErrors.description}</p>}
          </div>
          <Input
            label="Prix (FCFA)"
            type="number"
            min={500}
            value={form.price}
            onChange={(e) => updateField("price", e.target.value)}
            error={fieldErrors.price}
            required
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Select
              label="Catégorie"
              options={CATEGORIES}
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
              error={fieldErrors.category}
            />
            <Select
              label="Taille"
              options={SIZES}
              value={form.size}
              onChange={(e) => updateField("size", e.target.value)}
              error={fieldErrors.size}
            />
            <Select
              label="État"
              options={CONDITIONS}
              value={form.condition}
              onChange={(e) => updateField("condition", e.target.value)}
              error={fieldErrors.condition}
            />
            <Select
              label="Ville"
              options={CITIES}
              value={form.city}
              onChange={(e) => updateField("city", e.target.value)}
              error={fieldErrors.city}
            />
          </div>
          <Select
            label="Mode de remise accepté"
            options={DELIVERY_MODES}
            value={form.delivery_mode}
            onChange={(e) => updateField("delivery_mode", e.target.value)}
            error={fieldErrors.delivery_mode}
          />

          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" fullWidth disabled={submitting}>
            {submitting ? "Publication..." : "Publier mon annonce"}
          </Button>
        </form>
      </div>
    </div>
  );
}
