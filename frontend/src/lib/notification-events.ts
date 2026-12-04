type NotificationRefreshListener = () => void;

const listeners = new Set<NotificationRefreshListener>();

export function subscribeNotificationRefresh(listener: NotificationRefreshListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function triggerNotificationRefresh() {
  listeners.forEach((listener) => listener());
}
