"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { AuthGate } from "@/components/auth/AuthGate";
import { Badge } from "@/components/ui/Badge";
import { FastResponderBadge } from "@/components/seller/FastResponderBadge";
import { Button } from "@/components/ui/Button";
import { ApiErrorState } from "@/components/ui/ApiErrorState";
import { PriceTag } from "@/components/ui/PriceTag";
import { TransactionRowSkeleton } from "@/components/ui/Skeleton";
import { MediaImage } from "@/components/ui/MediaImage";
import { apiFetch } from "@/lib/api";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { formatRelative } from "@/lib/format";
import { subscribeMessageRefresh } from "@/lib/message-events";
import type { Conversation, PaginatedResponse } from "@/lib/types";

export default function MessagesPage() {
  return (
    <AuthGate loadingLabel="Chargement de tes messages...">
      <MessagesContent />
    </AuthGate>
  );
}

function MessagesContent() {
  const { user } = useRequireAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [nextUrl, setNextUrl] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fetchError, setFetchError] = useState(false);

  const loadConversations = useCallback(async () => {
    setFetchError(false);
    try {
      const data = await apiFetch<PaginatedResponse<Conversation>>("/messages/");
      setConversations(data.results);
      setNextUrl(data.next);
    } catch {
      setConversations([]);
      setNextUrl(null);
      setFetchError(true);
    } finally {
      setFetching(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (!nextUrl || loadingMore) return;
    setLoadingMore(true);
    try {
      const path = nextUrl.replace(/^https?:\/\/[^/]+/, "").replace("/api/v1", "");
      const data = await apiFetch<PaginatedResponse<Conversation>>(path);
      setConversations((prev) => [...prev, ...data.results]);
      setNextUrl(data.next);
    } finally {
      setLoadingMore(false);
    }
  }, [nextUrl, loadingMore]);

  useEffect(() => {
    if (!user) return;
    setFetching(true);
    loadConversations();
    const unsubscribe = subscribeMessageRefresh(loadConversations);
    const interval = setInterval(loadConversations, 20000);

    function onFocus() {
      loadConversations();
    }
    function onVisibilityChange() {
      if (document.visibilityState === "visible") loadConversations();
    }

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      unsubscribe();
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [user, loadConversations]);

  const unreadTotal = conversations.reduce((sum, conv) => sum + conv.unread_count, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Messages 💬</h1>
          <p className="text-sm text-encre/60">
            {unreadTotal > 0
              ? `${unreadTotal} message${unreadTotal > 1 ? "s" : ""} non lu${unreadTotal > 1 ? "s" : ""}`
              : "Négocie, pose tes questions, conclu ta vente."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFetching(true);
            loadConversations();
          }}
          className="text-sm font-semibold text-terracotta hover:underline"
        >
          Actualiser
        </button>
      </div>

      {fetching && conversations.length === 0 && !fetchError ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <TransactionRowSkeleton key={i} />
          ))}
        </div>
      ) : fetchError ? (
        <ApiErrorState onRetry={() => { setFetching(true); loadConversations(); }} />
      ) : conversations.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-encre/8">
          <p className="text-encre/60">Pas encore de conversation.</p>
          <Link href="/" className="mt-2 inline-block text-sm font-semibold text-terracotta hover:underline">
            Trouver une annonce →
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {conversations.map((conv) => {
            const hasUnread = conv.unread_count > 0;
            return (
              <Link
                key={conv.id}
                href={`/messages/${conv.id}`}
                className={`flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 transition hover:ring-terracotta/30 ${
                  hasUnread ? "ring-terracotta/40 bg-terracotta/5" : "ring-encre/8"
                }`}
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-encre/5">
                  {conv.listing_image ? (
                    <MediaImage src={conv.listing_image} alt="" fill className="object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center">👗</div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <p className={`truncate ${hasUnread ? "font-bold" : "font-semibold"}`}>
                        {conv.other_user.display_name}
                      </p>
                      <FastResponderBadge active={conv.other_user.is_fast_responder} className="shrink-0" />
                    </div>
                    {hasUnread && (
                      <Badge variant="verified">
                        {conv.unread_count} non lu{conv.unread_count > 1 ? "s" : ""}
                      </Badge>
                    )}
                  </div>
                  <p className={`truncate text-sm ${hasUnread ? "font-medium text-encre/80" : "text-encre/60"}`}>
                    {conv.listing_title}
                  </p>
                  {conv.last_message && (
                    <p className="truncate text-xs text-encre/50">
                      {conv.last_message.content} · {formatRelative(conv.last_message.created_at)}
                    </p>
                  )}
                </div>
                <PriceTag amount={conv.listing_price} size="sm" />
              </Link>
            );
          })}
        </div>
      )}

      {nextUrl && (
        <div className="flex justify-center pt-2">
          <Button variant="outline" disabled={loadingMore} onClick={loadMore}>
            {loadingMore ? "Chargement..." : "Charger plus de conversations"}
          </Button>
        </div>
      )}
    </div>
  );
}
