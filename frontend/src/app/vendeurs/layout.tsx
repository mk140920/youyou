import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vendeurs — Friperies et boutiques",
  description:
    "Découvre les vendeurs vérifiés YOUGOU à Abidjan et en Côte d'Ivoire. Friperies, particuliers et pros — triés par ventes, avis et réactivité.",
  alternates: {
    canonical: "/vendeurs",
  },
  openGraph: {
    title: "Vendeurs YOUGOU — Fouille. Trouve. Brille.",
    description:
      "Annuaire des vendeurs seconde main en Côte d'Ivoire. Filtre par ville, avis et délai de réponse.",
    url: "/vendeurs",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Vendeurs YOUGOU",
    description: "Trouve ta friperie ou ton vendeur préféré sur YOUGOU.",
  },
};

export default function VendeursLayout({ children }: LayoutProps<"/vendeurs">) {
  return children;
}
