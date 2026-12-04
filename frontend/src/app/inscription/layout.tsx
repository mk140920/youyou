import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Inscription",
  description: "Rejoins YOUGOU — marketplace mode seconde main en Côte d'Ivoire.",
  robots: { index: false, follow: false },
};

export default function InscriptionLayout({ children }: LayoutProps<"/inscription">) {
  return children;
}
