type MessageRefreshListener = () => void;

const listeners = new Set<MessageRefreshListener>();

export function subscribeMessageRefresh(listener: MessageRefreshListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function triggerMessageRefresh() {
  listeners.forEach((listener) => listener());
}
