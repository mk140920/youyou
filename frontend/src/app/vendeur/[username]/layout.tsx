import type { Metadata } from "next";

import { fetchPublicProfile, sellerOgDescription } from "@/lib/server-api";
import { resolveMediaUrl } from "@/lib/media";

type Props = LayoutProps<"/vendeur/[username]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const user = await fetchPublicProfile(username);

  if (!user) {
    return { title: "Vendeur introuvable" };
  }

  const title = `${user.display_name} — Vendeur YOUGOU`;
  const description = sellerOgDescription(user);
  const imageUrl = resolveMediaUrl(user.avatar);
  const images = imageUrl ? [{ url: imageUrl, alt: user.display_name }] : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: `/vendeur/${username}`,
    },
    openGraph: {
      title,
      description,
      type: "profile",
      url: `/vendeur/${username}`,
      images,
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export default function SellerProfileLayout({ children }: Props) {
  return children;
}
