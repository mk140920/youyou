import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Connexion",
  description: "Connecte-toi à YOUGOU pour acheter, vendre et échanger en Côte d'Ivoire.",
  robots: { index: false, follow: false },
};

export default function ConnexionLayout({ children }: LayoutProps<"/connexion">) {
  return children;
}
