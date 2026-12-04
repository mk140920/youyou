import Image, { type ImageProps } from "next/image";

import { resolveMediaUrl } from "@/lib/media";

type MediaImageProps = Omit<ImageProps, "src"> & {
  src: string | null | undefined;
  fallback?: React.ReactNode;
};

/**
 * Affiche une image servie par Django (/media/...).
 * `unoptimized` évite le proxy Next.js qui échoue en local avec localhost:8000.
 */
export function MediaImage({ src, alt, fallback, ...props }: MediaImageProps) {
  const resolved = resolveMediaUrl(src);

  if (!resolved) {
    return fallback ? <>{fallback}</> : null;
  }

  return <Image src={resolved} alt={alt} unoptimized {...props} />;
}
