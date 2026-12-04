import { API_URL } from "./constants";
import type { Listing, PaginatedResponse, User } from "./types";

function apiPathFromNextUrl(next: string | null): string | null {
  if (!next) return null;
  return next.replace(/^https?:\/\/[^/]+/, "").replace("/api/v1", "");
}

async function fetchAllPaginatedIds(listPath: string, idKey = "id"): Promise<number[]> {
  const ids: number[] = [];
  let path: string | null = listPath;

  while (path) {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 300 } });
    if (!res.ok) break;
    const data = (await res.json()) as PaginatedResponse<Record<string, unknown>>;
    for (const item of data.results) {
      const id = item[idKey];
      if (typeof id === "number") ids.push(id);
    }
    path = apiPathFromNextUrl(data.next);
  }

  return ids;
}

async function fetchAllPaginatedUsernames(listPath: string): Promise<string[]> {
  const usernames: string[] = [];
  let path: string | null = listPath;

  while (path) {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 300 } });
    if (!res.ok) break;
    const data = (await res.json()) as PaginatedResponse<User>;
    for (const user of data.results) {
      if (user.username) usernames.push(user.username);
    }
    path = apiPathFromNextUrl(data.next);
  }

  return usernames;
}

export async function fetchPublicListing(id: string): Promise<Listing | null> {
  try {
    const res = await fetch(`${API_URL}/listings/${id}/`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return (await res.json()) as Listing;
  } catch {
    return null;
  }
}

export async function fetchPublicProfile(username: string): Promise<User | null> {
  try {
    const res = await fetch(`${API_URL}/users/profiles/${username}/`, {
      next: { revalidate: 120 },
    });
    if (!res.ok) return null;
    return (await res.json()) as User;
  } catch {
    return null;
  }
}

export function listingOgDescription(listing: Listing): string {
  const price = listing.price.toLocaleString("fr-CI");
  const parts = [`${price} FCFA`, listing.seller.display_name];
  if (listing.description) {
    parts.push(listing.description.slice(0, 120));
  }
  return parts.join(" · ");
}

export function sellerOgDescription(user: User): string {
  const parts = [`@${user.username}`, `${user.sales_count} ventes`];
  if (Number(user.rating_count) > 0) {
    parts.push(`★ ${user.rating_avg}`);
  }
  if (user.bio) {
    parts.push(user.bio.slice(0, 120));
  }
  return parts.join(" · ");
}

export async function fetchPublicListingIds(): Promise<number[]> {
  return fetchAllPaginatedIds("/listings/");
}

export async function fetchPublicSellerUsernames(): Promise<string[]> {
  return fetchAllPaginatedUsernames("/users/search/?sitemap=1");
}