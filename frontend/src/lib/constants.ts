export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
export const MEDIA_URL = process.env.NEXT_PUBLIC_MEDIA_URL || "http://localhost:8000";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const CITIES = [
  { value: "abidjan", label: "Abidjan" },
  { value: "bouake", label: "Bouaké" },
  { value: "yamoussoukro", label: "Yamoussoukro" },
  { value: "san_pedro", label: "San-Pédro" },
] as const;

export const CATEGORIES = [
  { value: "haut", label: "Hauts" },
  { value: "bas", label: "Bas" },
  { value: "robe", label: "Robes" },
  { value: "chaussure", label: "Chaussures" },
  { value: "accessoire", label: "Accessoires" },
  { value: "ensemble", label: "Ensembles" },
  { value: "autre", label: "Autre" },
] as const;

export const SIZES = [
  { value: "xxs", label: "XXS" },
  { value: "xs", label: "XS" },
  { value: "s", label: "S" },
  { value: "m", label: "M" },
  { value: "l", label: "L" },
  { value: "xl", label: "XL" },
  { value: "xxl", label: "XXL" },
  { value: "unique", label: "Taille unique" },
] as const;

export const CONDITIONS = [
  { value: "neuf", label: "Neuf avec étiquette" },
  { value: "tres_bon", label: "Très bon état" },
  { value: "bon", label: "Bon état" },
  { value: "correct", label: "Correct" },
] as const;

export const USER_TYPES = [
  { value: "particulier", label: "Particulier" },
  { value: "vendeur_pro", label: "Vendeur pro" },
] as const;

export const DELIVERY_MODES = [
  { value: "in_app", label: "Paiement in-app (Mobile Money / Wave)" },
  { value: "in_person", label: "Remise en main propre" },
] as const;

export const PROMOTION_PRICE_FCFA = 2000;
export const PROMOTION_DAYS = 7;

export const MOBILE_PAYMENT_METHODS = [
  { value: "mtn", label: "MTN Mobile Money", icon: "📱" },
  { value: "orange", label: "Orange Money", icon: "🟠" },
  { value: "wave", label: "Wave", icon: "🌊" },
] as const;

export const PAYMENT_METHODS = [
  ...MOBILE_PAYMENT_METHODS,
  { value: "in_person", label: "Remise en main propre", icon: "🤝" },
] as const;

export const LISTING_SORT_OPTIONS = [
  { value: "-created_at", label: "Plus récentes" },
  { value: "created_at", label: "Plus anciennes" },
  { value: "price", label: "Prix croissant" },
  { value: "-price", label: "Prix décroissant" },
] as const;

export const SELLER_SORT_OPTIONS = [
  { value: "sales", label: "Plus de ventes" },
  { value: "rating", label: "Meilleures notes" },
  { value: "responsive", label: "Répondent vite" },
  { value: "recent", label: "Plus récents" },
] as const;

export const LISTING_STATUSES = [
  { value: "active", label: "Disponible", color: "bg-vert-wax/90" },
  { value: "sold", label: "Vendue", color: "bg-encre/70" },
  { value: "archived", label: "Archivée", color: "bg-or-wax/90 text-encre" },
] as const;

export function labelFor(
  list: readonly { value: string; label: string }[],
  value: string
): string {
  return list.find((item) => item.value === value)?.label || value;
}
