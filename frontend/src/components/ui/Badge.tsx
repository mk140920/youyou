interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "verified" | "premium" | "category";
  className?: string;
}

const styles = {
  default: "bg-encre/8 text-encre",
  verified: "bg-vert-wax/15 text-vert-wax",
  premium: "bg-or-wax/20 text-[#9a6b12]",
  category: "bg-vert-wax/10 text-vert-wax",
};

export function Badge({ children, variant = "default", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
