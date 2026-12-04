import { SITE_URL } from "./constants";

export function buildListingUrl(listingId: number): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/annonces/${listingId}`;
  }
  return `${SITE_URL}/annonces/${listingId}`;
}

export function buildSellerProfileUrl(username: string): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/vendeur/${username}`;
  }
  return `${SITE_URL}/vendeur/${username}`;
}

export function buildListingShareText(title: string, price: number, listingId: number): string {
  const url = buildListingUrl(listingId);
  return `${title} — ${price.toLocaleString("fr-CI")} FCFA sur YOUGOU\n${url}`;
}

export function buildSellerShareText(username: string, displayName: string, activeListings?: number): string {
  const url = buildSellerProfileUrl(username);
  const stock =
    activeListings != null && activeListings > 0
      ? ` — ${activeListings} pièce${activeListings > 1 ? "s" : ""} dispo`
      : "";
  return `Découvre la boutique ${displayName} (@${username}) sur YOUGOU${stock}\n${url}`;
}
