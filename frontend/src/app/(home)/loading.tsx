import { ListingGridSkeleton } from "@/components/ui/Skeleton";

export default function HomeLoading() {
  return (
    <div className="space-y-6">
      <div className="h-32 animate-pulse rounded-2xl bg-encre/10" />
      <ListingGridSkeleton count={8} />
    </div>
  );
}
