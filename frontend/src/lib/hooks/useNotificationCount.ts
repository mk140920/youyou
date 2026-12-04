"use client";

import { useEffect, useState } from "react";

import { useAuth } from "@/lib/auth";
import { countActionableNotifications, fetchNotifications } from "@/lib/notifications";
import { subscribeNotificationRefresh } from "@/lib/notification-events";

export function useNotificationCount() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user) {
      setCount(0);
      return;
    }

    let active = true;

    const load = async () => {
      if (!user) return;
      try {
        const items = await fetchNotifications(user.id);
        if (active) setCount(countActionableNotifications(items));
      } catch {
        if (active) setCount(0);
      }
    };

    load();
    const unsubscribe = subscribeNotificationRefresh(load);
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
