import { formatPrice } from "@/lib/format";

interface PriceTagProps {
  amount: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: "text-sm px-2 py-1",
  md: "text-base px-3 py-1.5",
  lg: "text-xl px-4 py-2",
};

export function PriceTag({ amount, size = "md", className = "" }: PriceTagProps) {
  return (
    <span
      className={`font-price inline-flex items-center rounded-lg bg-or-wax/20 text-[#8a5a00] ring-1 ring-or-wax/40 ${sizes[size]} ${className}`}
    >
      {formatPrice(amount)}&nbsp;FCFA
    </span>
  );
}
