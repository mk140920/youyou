import { TransactionRowSkeleton } from "@/components/ui/Skeleton";

export default function PublishLoading() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-encre/10" />
      <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-encre/8">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-11 animate-pulse rounded-xl bg-encre/10" />
        ))}
        <div className="h-32 animate-pulse rounded-xl bg-encre/10" />
      </div>
    </div>
  );
}
