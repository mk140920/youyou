import { formatRelative } from "@/lib/format";
import type { Review } from "@/lib/types";

export function ReviewList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return (
      <p className="rounded-xl bg-white p-6 text-center text-sm text-encre/50 ring-1 ring-encre/8">
        Pas encore d&apos;avis pour ce vendeur.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {reviews.map((review) => (
        <div key={review.id} className="rounded-xl bg-white p-4 ring-1 ring-encre/8">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold">{review.reviewer.display_name}</p>
            <span className="text-or-wax">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
          </div>
          <p className="mt-1 text-xs text-encre/50">
            {review.listing_title} · {formatRelative(review.created_at)}
          </p>
          {review.comment && <p className="mt-2 text-sm text-encre/80">{review.comment}</p>}
        </div>
      ))}
    </div>
  );
}
