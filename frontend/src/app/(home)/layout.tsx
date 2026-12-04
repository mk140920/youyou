import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Feed — Annonces seconde main",
  description:
    "Parcours les annonces mode seconde main à Abidjan et en Côte d'Ivoire. Filtre par taille, catégorie, prix et vendeur sur YOUGOU.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "YOUGOU — Fouille. Trouve. Brille.",
    description:
      "Marketplace seconde main en Côte d'Ivoire. Pépites du moment, friperies et particuliers vérifiés.",
    url: "/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "YOUGOU — Feed seconde main",
    description: "Trouve ta prochaine pépite à Abidjan sur YOUGOU.",
  },
};

export default function HomeLayout({ children }: LayoutProps<"/">) {
  return children;
}
