import { isFastResponder } from "@/lib/seller-stats";
import { Badge } from "@/components/ui/Badge";

interface FastResponderBadgeProps {
  avgResponseMinutes?: number | null | undefined;
  active?: boolean;
  className?: string;
}

export function FastResponderBadge({ avgResponseMinutes, active, className = "" }: FastResponderBadgeProps) {
  if (!active && !isFastResponder(avgResponseMinutes)) {
    return null;
  }

  return (
    <Badge variant="verified" className={className}>
      ⚡ Répond vite
    </Badge>
  );
}
