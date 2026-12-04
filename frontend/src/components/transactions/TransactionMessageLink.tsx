"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { openListingConversation } from "@/lib/messaging";
import { useToast } from "@/lib/toast";

interface TransactionMessageLinkProps {
  listingId: number;
  isBuyer: boolean;
  isSeller: boolean;
}

export function TransactionMessageLink({ listingId, isBuyer, isSeller }: TransactionMessageLinkProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  if (!isBuyer && !isSeller) return null;

  async function openConversation() {
    setLoading(true);
    try {
      const existing = await apiFetch<{ exists: boolean; id: number | null }>(
        `/messages/for-listing/?listing_id=${listingId}`
      );
      if (existing.exists && existing.id) {
        router.push(`/messages/${existing.id}`);
        return;
      }

      if (isBuyer) {
        const conversationId = await openListingConversation(
          listingId,
          "Salut ! Je reviens vers toi concernant notre transaction."
        );
        router.push(`/messages/${conversationId}`);
        return;
      }

      toast("Aucune conversation trouvée pour cette annonce.", "error");
    } catch (err) {
      toast(getApiErrorMessage(err, "Impossible d'ouvrir la conversation."), "error");
    } finally {
      setLoading(false);
    }
  }

  if (isSeller) {
    return (
      <Button variant="ghost" className="mt-3 px-0" disabled={loading} onClick={openConversation}>
        {loading ? "Ouverture..." : "💬 Ouvrir la conversation"}
      </Button>
    );
  }

  return (
    <Button variant="ghost" className="mt-3 px-0" disabled={loading} onClick={openConversation}>
      {loading ? "Ouverture..." : "💬 Contacter le vendeur"}
    </Button>
  );
}
