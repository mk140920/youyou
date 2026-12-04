import { ProfileHeaderSkeleton } from "@/components/ui/Skeleton";

export default function ProfileLoading() {
  return (
    <div className="space-y-8">
      <ProfileHeaderSkeleton />
      <ProfileHeaderSkeleton />
      <div className="h-40 animate-pulse rounded-2xl bg-encre/10" />
    </div>
  );
}
