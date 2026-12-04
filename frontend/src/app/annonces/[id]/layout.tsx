import type { Metadata } from "next";

import { fetchPublicListing, listingOgDescription } from "@/lib/server-api";
import { resolveMediaUrl } from "@/lib/media";

type Props = LayoutProps<"/annonces/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const listing = await fetchPublicListing(id);

  if (!listing) {
    return { title: "Annonce introuvable" };
  }

  const title = listing.status === "sold"
    ? `${listing.title} (Vendue)`
    : `${listing.title} — ${listing.price.toLocaleString("fr-CI")} FCFA`;
  const description = listingOgDescription(listing);
  const imageUrl = resolveMediaUrl(listing.primary_image);
  const images = imageUrl ? [{ url: imageUrl, alt: listing.title }] : undefined;
  const isUnavailable = listing.status === "sold" || listing.status === "archived";

  return {
    title,
    description,
    alternates: {
      canonical: `/annonces/${id}`,
    },
    robots: isUnavailable ? { index: false, follow: true } : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      url: `/annonces/${id}`,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export default function ListingDetailLayout({ children }: Props) {
  return children;
}
