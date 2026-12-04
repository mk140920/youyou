import type { Metadata } from "next";

import { fetchPublicListing, listingOgDescription } from "@/lib/server-api";
import { resolveMediaUrl } from "@/lib/media";

type Props = LayoutProps<"/acheter/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const listing = await fetchPublicListing(id);

  const title = listing
    ? `Acheter ${listing.title} — ${listing.price.toLocaleString("fr-CI")} FCFA`
    : "Finaliser l'achat";
  const description = listing
    ? `Paiement sécurisé YOUGOU pour « ${listing.title} ». ${listingOgDescription(listing)}`
    : "Paiement sécurisé YOUGOU — Mobile Money, Wave ou remise en main propre.";
  const imageUrl = listing ? resolveMediaUrl(listing.primary_image) : undefined;

  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
    },
    openGraph: listing
      ? {
          title,
          description,
          type: "website",
          url: `/acheter/${id}`,
          images: imageUrl ? [{ url: imageUrl, alt: listing.title }] : undefined,
        }
      : undefined,
  };
}

export default function CheckoutLayout({ children }: Props) {
  return children;
}
