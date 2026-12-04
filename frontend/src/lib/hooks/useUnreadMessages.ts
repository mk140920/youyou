"use client";

import { useEffect, useState } from "react";

import { useAuth } from "@/lib/auth";
import { fetchUnreadMessageCount } from "@/lib/messaging";
import { subscribeMessageRefresh } from "@/lib/message-events";

export function useUnreadMessages() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user) {
      setCount(0);
      return;
    }

    let active = true;

    const load = async () => {
      try {
        const total = await fetchUnreadMessageCount();
        if (active) setCount(total);
      } catch {
        if (active) setCount(0);
      }
    };

    load();
    const unsubscribe = subscribeMessageRefresh(load);
    const interval = setInterval(load, 20000);

    function onFocus() {
      load();
    }
    window.addEventListener("focus", onFocus);

    return () => {
      active = false;
      unsubscribe();
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [user]);

  return count;
}
