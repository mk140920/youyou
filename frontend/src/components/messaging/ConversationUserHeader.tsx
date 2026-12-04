"use client";

import Link from "next/link";

import { FastResponderBadge } from "@/components/seller/FastResponderBadge";
import { Badge } from "@/components/ui/Badge";
import type { User } from "@/lib/types";

interface ConversationUserHeaderProps {
  user: User;
  subtitle?: React.ReactNode;
}

export function ConversationUserHeader({ user, subtitle }: ConversationUserHeaderProps) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/vendeur/${user.username}`} className="font-semibold hover:text-terracotta">
          {user.display_name}
        </Link>
        {user.is_verified_seller && (
          <Badge variant="verified" className="px-2 py-0.5 text-[10px]">
            ✓ Vérifié
          </Badge>
        )}
        <FastResponderBadge active={user.is_fast_responder} />
      </div>
      <p className="text-xs text-encre/50">@{user.username}</p>
      {subtitle}
    </div>
  );
}
