"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { buildListingShareText, buildListingUrl } from "@/lib/share";
import { useToast } from "@/lib/toast";

interface ShareListingButtonProps {
  listingId: number;
  title: string;
  price: number;
}

export function ShareListingButton({ listingId, title, price }: ShareListingButtonProps) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const url = buildListingUrl(listingId);
  const text = buildListingShareText(title, price, listingId);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`;

  async function copyLink() {
    const copied = await navigator.clipboard.writeText(url).then(() => true).catch(() => false);
    if (copied) {
      toast("Lien de l'annonce copié !", "success");
    } else {
      toast("Impossible de copier le lien.", "error");
    }
  }

  async function shareNative() {
    if (navigator.share) {
      try {
        await navigator.share({ title: `YOUGOU — ${title}`, text, url });
        return;
      } catch {
        /* cancelled */
      }
    }
    await copyLink();
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-xl border border-encre/15 bg-white px-4 py-2 text-sm font-semibold text-encre transition hover:border-vert-wax hover:text-vert-wax"
      >
        📤 Partager
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-encre/40 p-4 sm:items-center"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl ring-1 ring-encre/10"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-labelledby="share-listing-title"
          >
            <h3 id="share-listing-title" className="font-display text-lg font-bold">
              Partager l&apos;annonce
            </h3>
            <p className="mt-1 text-sm text-encre/60">{title}</p>

            <div className="mt-4 flex justify-center rounded-xl bg-ivoire p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrUrl} alt={`QR code annonce ${title}`} width={180} height={180} className="rounded-lg" />
            </div>

            <p className="mt-3 break-all rounded-xl bg-ivoire px-3 py-2 text-xs text-encre/70">{url}</p>

            <div className="mt-4 flex flex-col gap-2">
              <Button fullWidth onClick={shareNative}>
                Partager sur WhatsApp
              </Button>
              <Button variant="secondary" fullWidth onClick={copyLink}>
                Copier le lien
              </Button>
              <Button variant="ghost" fullWidth onClick={() => setOpen(false)}>
                Fermer
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
