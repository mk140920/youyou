import type { MetadataRoute } from "next";

import { fetchPublicListingIds, fetchPublicSellerUsernames } from "@/lib/server-api";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const staticRoutes = [
  "",
  "/vendeurs",
  "/connexion",
  "/inscription",
  "/mot-de-passe-oublie",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [listingIds, sellerUsernames] = await Promise.all([
    fetchPublicListingIds(),
    fetchPublicSellerUsernames(),
  ]);

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? "hourly" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  const listingEntries: MetadataRoute.Sitemap = listingIds.map((id) => ({
    url: `${SITE_URL}/annonces/${id}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const sellerEntries: MetadataRoute.Sitemap = sellerUsernames.map((username) => ({
    url: `${SITE_URL}/vendeur/${username}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticEntries, ...listingEntries, ...sellerEntries];
}
