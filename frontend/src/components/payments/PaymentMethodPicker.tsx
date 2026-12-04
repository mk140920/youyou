"use client";

import { MOBILE_PAYMENT_METHODS, PAYMENT_METHODS } from "@/lib/constants";

const METHOD_STYLES: Record<string, { ring: string; bg: string; badge?: string }> = {
  mtn: {
    ring: "border-[#FFCC00]",
    bg: "bg-[#FFCC00]/10",
    badge: "MTN",
  },
  orange: {
    ring: "border-[#FF7900]",
    bg: "bg-[#FF7900]/10",
    badge: "Orange",
  },
  wave: {
    ring: "border-[#1DC4FF]",
    bg: "bg-[#1DC4FF]/10",
    badge: "Wave",
  },
  in_person: {
    ring: "border-vert-wax",
    bg: "bg-vert-wax/10",
  },
};

interface PaymentMethodPickerProps {
  methods: readonly { value: string; label: string; icon: string }[];
  value: string;
  onChange: (value: string) => void;
}

export function PaymentMethodPicker({ methods, value, onChange }: PaymentMethodPickerProps) {
  return (
    <div className="space-y-2">
      {methods.map((method) => {
        const style = METHOD_STYLES[method.value] ?? {
          ring: "border-terracotta",
          bg: "bg-terracotta/5",
        };
        const selected = value === method.value;
        const isMobile = MOBILE_PAYMENT_METHODS.some((m) => m.value === method.value);

        return (
          <label
            key={method.value}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
              selected ? `${style.ring} ${style.bg}` : "border-encre/10 hover:border-encre/20"
            }`}
          >
            <input
              type="radio"
              name="payment_method"
              value={method.value}
              checked={selected}
              onChange={() => onChange(method.value)}
              className="sr-only"
            />
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-xl ring-1 ring-encre/10">
              {method.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{method.label}</span>
              {isMobile && (
                <span className="text-xs text-encre/50">Paiement simulé — pas de débit réel</span>
              )}
              {method.value === "in_person" && (
                <span className="text-xs text-encre/50">Propose un lieu et un créneau au vendeur</span>
              )}
            </span>
            {style.badge && (
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-encre/70 ring-1 ring-encre/10">
                {style.badge}
              </span>
            )}
            <span
              className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                selected ? "border-terracotta bg-terracotta" : "border-encre/20"
              }`}
              aria-hidden
            />
          </label>
        );
      })}
    </div>
  );
}

export { PAYMENT_METHODS };
