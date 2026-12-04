import { apiFetch } from "@/lib/api";

export interface AppNotification {
  id: string;
  type:
    | "message"
    | "seller_replied"
    | "buyer_message"
    | "sale_pending"
    | "purchase_pending"
    | "review_request"
    | "sale_completed"
    | "purchase_completed"
    | "promotion_active"
    | "promotion_expiring";
  title: string;
  body: string;
  href: string;
  created_at: string;
  priority: number;
}

export async function fetchNotifications(_userId?: number): Promise<AppNotification[]> {
  return apiFetch<AppNotification[]>("/notifications/");
}

export function countActionableNotifications(items: AppNotification[]): number {
  return items.filter(isActionableNotification).length;
}

export function isActionableNotification(item: AppNotification): boolean {
  return (
    item.type === "message" ||
    item.type === "seller_replied" ||
    item.type === "buyer_message" ||
    item.type === "sale_pending" ||
    item.type === "purchase_pending" ||
    item.type === "review_request" ||
    item.type === "promotion_expiring"
  );
}
