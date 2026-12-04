import type { Metadata, Viewport } from "next";
import { Fraunces, JetBrains_Mono, Manrope } from "next/font/google";
import { Suspense } from "react";

import { OnboardingGuard } from "@/components/auth/OnboardingGuard";
import { BottomNav } from "@/components/layout/BottomNav";
import { Header } from "@/components/layout/Header";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { OfflineBanner } from "@/components/pwa/OfflineBanner";
import { AuthProvider } from "@/lib/auth";
import { ToastProvider } from "@/lib/toast";

import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "YOUGOU — Fouille. Trouve. Brille.",
    template: "%s | YOUGOU",
  },
  description:
    "Marketplace mode seconde main en Côte d'Ivoire. Trouve des pièces uniques à Abidjan et au-delà.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "YOUGOU",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/icon-192.png",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
  openGraph: {
    type: "website",
    locale: "fr_CI",
    url: SITE_URL,
    siteName: "YOUGOU",
    title: "YOUGOU — Fouille. Trouve. Brille.",
    description:
      "Marketplace mode seconde main en Côte d'Ivoire. Trouve des pièces uniques à Abidjan et au-delà.",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "YOUGOU" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "YOUGOU — Fouille. Trouve. Brille.",
    description: "Marketplace mode seconde main en Côte d'Ivoire.",
    images: ["/icon-512.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#C1440E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${manrope.variable} ${fraunces.variable} ${jetbrains.variable} h-full`}>
      <body className="min-h-full bg-ivoire text-encre antialiased">
        <AuthProvider>
          <Suspense fallback={null}>
            <OnboardingGuard>
              <ToastProvider>
                <ServiceWorkerRegister />
                <OfflineBanner />
                <div className="wax-pattern flex min-h-full flex-col pb-20 md:pb-0">
                  <Suspense fallback={<div className="h-[60px] border-b border-encre/10" />}>
                    <Header />
                  </Suspense>
                  <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
                  <Suspense fallback={null}>
                    <BottomNav />
                  </Suspense>
                </div>
              </ToastProvider>
            </OnboardingGuard>
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
