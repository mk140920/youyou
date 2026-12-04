"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { getApiErrorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { loginPath } from "@/lib/auth-redirect";
import { openListingConversation } from "@/lib/messaging";
import { useToast } from "@/lib/toast";

interface ContactSellerButtonProps {
  listingId: number | null | undefined;
  sellerUsername: string;
  returnPath: string;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  label?: string;
}

export function ContactSellerButton({
  listingId,
  sellerUsername,
  returnPath,
  variant = "primary",
  label = "Contacter le vendeur",
}: ContactSellerButtonProps) {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  if (!listingId || user?.username === sellerUsername) {
    return null;
  }

  async function handleContact() {
    if (!listingId) return;

    if (!user) {
      router.push(loginPath(returnPath));
      return;
    }

    setLoading(true);
    try {
      const conversationId = await openListingConversation(
        listingId,
        "Salut ! Je découvre ta boutique sur YOUGOU, tu as des pièces dispo ?"
      );
      router.push(`/messages/${conversationId}`);
    } catch (err) {
      toast(getApiErrorMessage(err, "Impossible d'ouvrir la conversation."), "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant={variant} onClick={handleContact} disabled={loading}>
      {loading ? "Ouverture..." : label}
    </Button>
  );
}
