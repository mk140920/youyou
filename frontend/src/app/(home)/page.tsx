"use client";

import { Suspense } from "react";

import { HomeFeed } from "@/components/home/HomeFeed";

export default function HomePage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-encre/50">Chargement du yougou...</div>}>
      <HomeFeed />
    </Suspense>
  );
}
