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
      <span className="inline-flex items-center rounded-full bg-zinc-200 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300">
        Out of stock
      </span>
    );
  }
  const label =
    level === "low"
      ? "Low stock"
      : level === "medium"
        ? "In stock"
        : "In stock";
  const color =
    level === "low"
      ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
      : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${color}`}
    >
      {label}
    </span>
  );
}
