import { ListingGridSkeleton, ProfileHeaderSkeleton } from "@/components/ui/Skeleton";

export default function SellerProfileLoading() {
  return (
    <div className="space-y-8">
      <ProfileHeaderSkeleton />
      <div className="h-28 animate-pulse rounded-2xl bg-encre/10" />
      <ListingGridSkeleton count={4} />
    </div>
  );
}
