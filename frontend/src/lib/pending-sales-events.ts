type PendingSalesRefreshListener = () => void;

const listeners = new Set<PendingSalesRefreshListener>();

export function subscribePendingSalesRefresh(listener: PendingSalesRefreshListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function triggerPendingSalesRefresh() {
  listeners.forEach((listener) => listener());
}
