"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { ConversationRelatedSellers } from "@/components/messaging/ConversationRelatedSellers";
import { ConversationUserHeader } from "@/components/messaging/ConversationUserHeader";
import { AuthGate } from "@/components/auth/AuthGate";
import { Button } from "@/components/ui/Button";
import { ApiErrorState } from "@/components/ui/ApiErrorState";
import { Input } from "@/components/ui/Input";
import { apiFetch, ApiError, getApiErrorMessage } from "@/lib/api";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { formatRelative } from "@/lib/format";
import { mergeMessages, useConversationUpdates } from "@/lib/messaging";
import { triggerMessageRefresh } from "@/lib/message-events";
import { triggerNotificationRefresh } from "@/lib/notification-events";
import { useToast } from "@/lib/toast";
import type { Conversation } from "@/lib/types";

export default function ChatPage() {
  return (
    <AuthGate loadingLabel="Chargement de la conversation...">
      <ChatContent />
    </AuthGate>
  );
}

function ChatContent() {
  const params = useParams();
  const id = params.id as string;
  const { user } = useRequireAuth();
  const { toast } = useToast();
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [conversationLoading, setConversationLoading] = useState(true);
  const [loadError, setLoadError] = useState<"not_found" | "network" | null>(null);
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const handleNewMessages = useCallback((messages: Conversation["messages"]) => {
    setConversation((prev) => {
      if (!prev) return prev;
      return { ...prev, messages: mergeMessages(prev.messages, messages || []) };
    });
  }, []);

  const { setBaseline, bumpLastId } = useConversationUpdates(id, Boolean(user && conversation), handleNewMessages);

  const loadConversation = useCallback(async () => {
    setConversationLoading(true);
    setLoadError(null);
    try {
      const data = await apiFetch<Conversation>(`/messages/${id}/`);
      setConversation(data);
      setBaseline(data.messages);
      await apiFetch(`/messages/${id}/read/`, { method: "POST" });
      triggerNotificationRefresh();
      triggerMessageRefresh();
    } catch (err) {
      setConversation(null);
      setLoadError(err instanceof ApiError && (err.status === 404 || err.status === 403) ? "not_found" : "network");
    } finally {
      setConversationLoading(false);
    }
  }, [id, setBaseline]);

  useEffect(() => {
    if (!user) return;
    loadConversation();
  }, [user, loadConversation]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation?.messages?.length]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim() || !user) return;
    setSending(true);
    try {
      const sent = await apiFetch<{ id: number; content: string; created_at: string }>(
        `/messages/${id}/messages/`,
        {
          method: "POST",
          body: JSON.stringify({ content: content.trim() }),
        }
      );
      setContent("");
      setConversation((prev) => {
        if (!prev || !user) return prev;
        const optimistic = {
          id: sent.id,
          sender: user,
          content: sent.content,
          is_read: true,
          created_at: sent.created_at,
        };
        return { ...prev, messages: mergeMessages(prev.messages, [optimistic]) };
      });
      bumpLastId(sent.id);
      triggerNotificationRefresh();
      triggerMessageRefresh();
    } catch (err) {
      toast(getApiErrorMessage(err, "Impossible d'envoyer le message."), "error");
    } finally {
      setSending(false);
    }
  }

  if (conversationLoading) {
    return <div className="py-20 text-center text-encre/50">Chargement de la conversation...</div>;
  }

  if (!user) {
    return null;
  }

  if (loadError === "not_found" || !conversation) {
    return (
      <ApiErrorState
        emoji="💬"
        title="Conversation introuvable"
        message="Ce fil de discussion n'existe pas ou tu n'y as pas accès."
        action={
          <Link href="/messages" className="mt-4 inline-block text-sm font-semibold text-terracotta hover:underline">
            Retour aux messages →
          </Link>
        }
      />
    );
  }

  if (loadError === "network") {
    return <ApiErrorState onRetry={loadConversation} />;
  }

  const messages = conversation.messages || [];

  return (
    <>
    <div className="mx-auto flex min-h-[calc(100dvh-7rem)] max-h-[calc(100dvh-7rem)] max-w-2xl flex-col rounded-2xl bg-white ring-1 ring-encre/8 md:min-h-[calc(100vh-12rem)] md:max-h-none">
      <div className="flex items-start justify-between gap-3 border-b border-encre/10 p-4">
        <ConversationUserHeader
          user={conversation.other_user}
          subtitle={
            <Link
              href={`/annonces/${conversation.listing}`}
              className="mt-1 inline-block text-sm text-terracotta hover:underline"
            >
              {conversation.listing_title} →
            </Link>
          }
        />
        <div className="flex flex-col items-end gap-2">
          {conversation.viewer_is_buyer && (
            conversation.buyer_pending_transaction_id ? (
              <Link href="/transactions?tab=buyer">
                <Button variant="secondary" className="px-3 py-2 text-xs">
                  Ma demande
                </Button>
              </Link>
            ) : (
              <Link href={`/acheter/${conversation.listing}`}>
                <Button variant="secondary" className="px-3 py-2 text-xs">
                  Acheter
                </Button>
              </Link>
            )
          )}
          <Link href="/messages" className="text-sm text-encre/50 hover:text-encre">
            Retour
          </Link>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <p className="py-8 text-center text-sm text-encre/50">
            Démarre la négociation — envoie ton premier message ci-dessous.
          </p>
        ) : (
          messages.map((msg) => {
          const mine = msg.sender.id === user.id;
          return (
            <div key={msg.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                  mine ? "bg-terracotta text-white" : "bg-ivoire text-encre"
                }`}
              >
                <p>{msg.content}</p>
                <p className={`mt-1 text-[10px] ${mine ? "text-white/70" : "text-encre/40"}`}>
                  {formatRelative(msg.created_at)}
                </p>
              </div>
            </div>
          );
        })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={sendMessage} className="flex gap-2 border-t border-encre/10 p-4">
        <Input
          placeholder="Ton message..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" disabled={sending}>
          Envoyer
        </Button>
      </form>
    </div>
    {conversation.viewer_is_buyer && (
      <ConversationRelatedSellers excludeUsername={conversation.other_user.username} />
    )}
  </>
  );
}
