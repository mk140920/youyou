"use client";

import { useEffect, useState } from "react";

export function OfflineBanner() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-or-wax/30 bg-or-wax/20 px-4 py-2 text-center text-sm font-medium text-encre"
    >
      📡 Tu es hors ligne — certaines actions seront indisponibles jusqu&apos;au retour du réseau.
    </div>
  );
}
