"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/lib/api";
import { triggerNotificationRefresh } from "@/lib/notification-events";
import type { Review } from "@/lib/types";

interface ReviewFormProps {
  transactionId: number;
  onSuccess: (review: Review) => void;
}

export function ReviewForm({ transactionId, onSuccess }: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const review = await apiFetch<Review>("/reviews/", {
        method: "POST",
        body: JSON.stringify({ transaction_id: transactionId, rating, comment }),
      });
      onSuccess(review);
      triggerNotificationRefresh();
    } catch {
      setError("Impossible d'envoyer l'avis.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-3 space-y-3 rounded-xl bg-ivoire p-4">
      <p className="text-sm font-semibold">Laisser un avis</p>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            className={`text-2xl transition ${star <= rating ? "opacity-100" : "opacity-30"}`}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        className="w-full rounded-xl border border-encre/15 px-3 py-2 text-sm outline-none focus:border-terracotta"
        rows={3}
        placeholder="Comment s'est passée la transaction ? (optionnel)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      <Button type="submit" variant="secondary" disabled={loading}>
        {loading ? "Envoi..." : "Publier l'avis"}
      </Button>
    </form>
  );
}
