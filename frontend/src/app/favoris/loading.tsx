import { ListingGridSkeleton } from "@/components/ui/Skeleton";

export default function FavoritesLoading() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-encre/10" />
      <ListingGridSkeleton count={4} />
    </div>
  );
}
