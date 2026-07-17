"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import type { AppliedFilters, ProductCard as ProductCardType } from "@/lib/types";
import { isHandledMessage, mapRawProducts, searchProducts } from "@/lib/tools";
import { useChatActions } from "../ChatActionsContext";
import ProductCard from "./ProductCard";

/** Keep the first occurrence of each product id (pages can overlap). */
function dedupeById(list: ProductCardType[]): ProductCardType[] {
  const seen = new Set<string>();
  const out: ProductCardType[] = [];
  for (const p of list) {
    if (!seen.has(p.id)) {
      seen.add(p.id);
      out.push(p);
    }
  }
  return out;
}

export default function ProductList({
  items,
  next_cursor,
  applied_filters,
}: {
  items: ProductCardType[];
  next_cursor: string | null;
  applied_filters?: AppliedFilters | null;
}) {
  const { sendMessage } = useChatActions();
  const [products, setProducts] = useState<ProductCardType[]>(() =>
    dedupeById(items)
  );
  const [cursor, setCursor] = useState<string | null>(next_cursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canPaginateDirectly = Boolean(applied_filters?.q && cursor);

  const loadMore = async () => {
    if (loading || !cursor) return;

    // No usable query to replay — fall back to the conversational path.
    if (!applied_filters?.q) {
      sendMessage("Show me more results");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await searchProducts({
        q: applied_filters.q,
        limit: applied_filters.limit,
        in_stock_only: applied_filters.in_stock_only,
        cursor,
      });
      if (isHandledMessage(res)) {
        setError(res.message);
        setCursor(null);
        return;
      }
      setProducts((prev) =>
        dedupeById([...prev, ...mapRawProducts(res.results)])
      );
      setCursor(res.next_cursor);
    } catch {
      setError("Couldn't load more results. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (products.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {error && (
        <div className="text-xs text-red-600 dark:text-red-400">{error}</div>
      )}

      {cursor && (
        <button
          type="button"
          onClick={loadMore}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {loading
            ? "Loading…"
            : canPaginateDirectly
              ? "Load more"
              : "Show me more"}
        </button>
      )}
    </div>
  );
}
