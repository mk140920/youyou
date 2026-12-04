import { Suspense } from "react";

import { PublicSellerProfileView } from "@/components/seller/PublicSellerProfileView";

export default function PublicProfilePage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-encre/50">Chargement...</div>}>
      <PublicSellerProfileView />
    </Suspense>
  );
}
