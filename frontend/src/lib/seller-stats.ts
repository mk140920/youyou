export const FAST_RESPONDER_MAX_MINUTES = 60;

export function formatResponseTime(minutes: number | null | undefined): string {
  if (minutes == null || minutes <= 0) {
    return "—";
  }
  if (minutes < 60) {
    return `~${Math.round(minutes)} min`;
  }
  if (minutes < 1440) {
    return `~${Math.round(minutes / 60)} h`;
  }
  return `~${Math.round(minutes / 1440)} j`;
}

export function isFastResponder(minutes: number | null | undefined): boolean {
  return minutes != null && minutes > 0 && minutes <= FAST_RESPONDER_MAX_MINUTES;
}
