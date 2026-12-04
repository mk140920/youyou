"use client";

import { useCallback, useEffect, useRef } from "react";

import { apiFetch, getAccessToken } from "@/lib/api";
import { API_URL } from "@/lib/constants";
import { triggerMessageRefresh } from "@/lib/message-events";
import { triggerNotificationRefresh } from "@/lib/notification-events";
import type { Message } from "@/lib/types";

export function useConversationUpdates(
  conversationId: string,
  enabled: boolean,
  onNewMessages: (messages: Message[]) => void
) {
  const lastIdRef = useRef(0);
  const onNewMessagesRef = useRef(onNewMessages);
  onNewMessagesRef.current = onNewMessages;

  const setBaseline = useCallback((messages: Message[] | undefined) => {
    lastIdRef.current = messages?.at(-1)?.id ?? 0;
  }, []);

  const bumpLastId = useCallback((messageId: number) => {
    lastIdRef.current = Math.max(lastIdRef.current, messageId);
  }, []);

  useEffect(() => {
    if (!enabled || !conversationId) return;

    let active = true;
    let eventSource: EventSource | null = null;
    let pollInterval: ReturnType<typeof setInterval> | null = null;

    function handleMessages(messages: Message[]) {
      if (!active || messages.length === 0) return;
      onNewMessagesRef.current(messages);
      lastIdRef.current = messages.at(-1)!.id;
    }

    function startPolling() {
      if (pollInterval) return;
      pollInterval = setInterval(async () => {
        try {
          const data = await apiFetch<{ messages: Message[] }>(
            `/messages/${conversationId}/updates/?since=${lastIdRef.current}`
          );
          handleMessages(data.messages);
        } catch {
          /* ignore */
        }
      }, 4000);
    }

    const token = getAccessToken();
    if (token && typeof EventSource !== "undefined") {
      const url = `${API_URL}/messages/${conversationId}/stream/?token=${encodeURIComponent(token)}&since=${lastIdRef.current}`;
      eventSource = new EventSource(url);

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as { messages: Message[] };
          handleMessages(data.messages);
        } catch {
          /* ignore malformed payloads */
        }
      };

      eventSource.onerror = () => {
        eventSource?.close();
        eventSource = null;
        startPolling();
      };
    } else {
      startPolling();
    }

    return () => {
      active = false;
      eventSource?.close();
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [conversationId, enabled]);

  return { setBaseline, bumpLastId };
}

export function mergeMessages(existing: Message[] | undefined, incoming: Message[]): Message[] {
  const base = existing ?? [];
  const ids = new Set(base.map((m) => m.id));
  const merged = [...base];
  for (const msg of incoming) {
    if (!ids.has(msg.id)) merged.push(msg);
  }
  return merged.sort((a, b) => a.id - b.id);
}

export async function fetchUnreadMessageCount(): Promise<number> {
  const data = await apiFetch<{ count: number }>("/messages/unread/");
  return data.count;
}

interface ConversationLookup {
  exists: boolean;
  id: number | null;
}

/** Ouvre la conversation existante ou en démarre une nouvelle pour une annonce. */
export async function openListingConversation(listingId: number, message: string): Promise<number> {
  const existing = await apiFetch<ConversationLookup>(
    `/messages/for-listing/?listing_id=${listingId}`
  );

  if (existing.exists && existing.id) {
    return existing.id;
  }

  const conversation = await apiFetch<{ id: number }>("/messages/start/", {
    method: "POST",
    body: JSON.stringify({ listing_id: listingId, message: message.trim() }),
  });

  triggerNotificationRefresh();
  triggerMessageRefresh();
  return conversation.id;
}
