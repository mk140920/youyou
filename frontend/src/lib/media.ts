import { MEDIA_URL } from "./constants";

/** Normalise une URL d'image API (relative ou absolue) vers le serveur média Django. */
export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/")) return `${MEDIA_URL}${url}`;
  return `${MEDIA_URL}/${url}`;
}
