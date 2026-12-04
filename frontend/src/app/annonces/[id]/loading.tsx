import { ListingGridSkeleton } from "@/components/ui/Skeleton";

export default function ListingDetailLoading() {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="aspect-[4/5] animate-pulse rounded-2xl bg-encre/10" />
      <div className="space-y-4">
        <div className="h-6 w-2/3 animate-pulse rounded-lg bg-encre/10" />
        <div className="h-8 w-1/3 animate-pulse rounded-lg bg-encre/10" />
        <div className="h-24 animate-pulse rounded-xl bg-encre/10" />
        <div className="h-32 animate-pulse rounded-2xl bg-encre/10" />
      </div>
    </div>
  );
}
