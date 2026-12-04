import { ProfileHeaderSkeleton } from "@/components/ui/Skeleton";

export default function SellersLoading() {
  return (
    <div className="space-y-6">
      <div className="h-16 animate-pulse rounded-xl bg-encre/10" />
      <ProfileHeaderSkeleton />
      <ProfileHeaderSkeleton />
    </div>
  );
}
