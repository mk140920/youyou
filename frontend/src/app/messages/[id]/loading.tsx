import { TransactionRowSkeleton } from "@/components/ui/Skeleton";

export default function ConversationLoading() {
  return (
    <div className="space-y-4">
      <div className="h-16 animate-pulse rounded-2xl bg-encre/10" />
      {Array.from({ length: 5 }).map((_, i) => (
        <TransactionRowSkeleton key={i} />
      ))}
    </div>
  );
}
