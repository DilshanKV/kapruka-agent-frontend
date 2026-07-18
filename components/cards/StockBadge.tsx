import type { ProductCard } from "@/lib/types";

export default function StockBadge({
  inStock,
  level,
}: {
  inStock: boolean;
  level?: ProductCard["stock_level"];
}) {
  if (!inStock) {
    return (
      <span className="inline-flex items-center rounded-full border border-zinc-600/50 bg-zinc-700/30 px-2 py-0.5 text-xs font-medium text-zinc-400">
        Out of stock
      </span>
    );
  }
  const isLow = level === "low";
  const color = isLow
    ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
    : "border-emerald-400/40 bg-emerald-400/10 text-emerald-300";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${color}`}
    >
      {isLow ? "Low stock" : "In stock"}
    </span>
  );
}
