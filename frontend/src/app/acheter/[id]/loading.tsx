import { TransactionRowSkeleton } from "@/components/ui/Skeleton";

export default function CheckoutLoading() {
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="h-40 animate-pulse rounded-2xl bg-encre/10" />
      <TransactionRowSkeleton />
    </div>
  );
}
