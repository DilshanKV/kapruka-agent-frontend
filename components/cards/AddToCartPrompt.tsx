"use client";

import { Check, ShoppingCart } from "lucide-react";
import type { ProductCard } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { useCart } from "../CartContext";
import ProductImage from "./ProductImage";

/**
 * Confirmation card shown when the agent added product(s) to the cart from chat
 * (`add_to_cart` component). Presentational only — the actual cart mutation is
 * applied once in ChatWindow when the response arrives, so re-rendering history
 * never re-adds items.
 */
export default function AddToCartPrompt({ items }: { items: ProductCard[] }) {
  const { openCart } = useCart();

  if (!items || items.length === 0) return null;

  return (
    <div className="hud-panel glow-cyan flex flex-col gap-2 rounded-xl p-3">
      <div className="flex items-center gap-1.5 text-sm font-medium text-cyan-300">
        <Check className="h-4 w-4" />
        Added to your cart
      </div>

      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-2">
            <ProductImage
              src={item.image_url}
              alt={item.name}
              className="h-9 w-9 shrink-0 rounded-md object-cover"
            />
            <span className="min-w-0 flex-1 truncate text-sm text-zinc-200">
              {item.name}
            </span>
            {item.price && (
              <span className="shrink-0 text-sm text-zinc-400">
                {formatMoney(item.price)}
              </span>
            )}
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={openCart}
        className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-400/5 px-3 py-1.5 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-400/15"
      >
        <ShoppingCart className="h-3.5 w-3.5" />
        View cart
      </button>
    </div>
  );
}
