type PendingPurchasesRefreshListener = () => void;

const listeners = new Set<PendingPurchasesRefreshListener>();

export function subscribePendingPurchasesRefresh(listener: PendingPurchasesRefreshListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function triggerPendingPurchasesRefresh() {
  listeners.forEach((listener) => listener());
}
