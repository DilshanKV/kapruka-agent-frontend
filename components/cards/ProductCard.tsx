"use client";

import { useState } from "react";
import type { ProductCard as ProductCardType } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { ShoppingCart, Check, Heart } from "lucide-react";
import { useChatActions } from "../ChatActionsContext";
import { useCart } from "../CartContext";
import ProductImage from "./ProductImage";
import StockBadge from "./StockBadge";

export default function ProductCard({
  product,
}: {
  product: ProductCardType;
}) {
  const { openProductDetail } = useChatActions();
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const [wished, setWished] = useState(false);

  const onAdd = () => {
    add(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="hud-panel group flex flex-col overflow-hidden rounded-2xl border border-cyan-500/20 transition-shadow hover:border-cyan-400/50 hover:shadow-[0_0_22px_-6px_rgba(34,211,238,0.55)]">
      <div className="relative">
        <button
          type="button"
          onClick={() => openProductDetail(product.id)}
          className="block w-full cursor-pointer text-left"
        >
          <ProductImage
            src={product.image_url}
            alt={product.name}
            className="h-40 w-full object-cover"
          />
        </button>
        <button
          type="button"
          onClick={() => setWished((w) => !w)}
          aria-label="Toggle wishlist"
          aria-pressed={wished}
          className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#05070e]/70 backdrop-blur transition-colors hover:text-rose-400"
        >
          <Heart
            className={`h-4 w-4 ${
              wished ? "fill-rose-500 text-rose-500" : "text-zinc-300"
            }`}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <button
          type="button"
          onClick={() => openProductDetail(product.id)}
          className="line-clamp-2 cursor-pointer text-left text-sm font-medium text-zinc-100 hover:text-cyan-300"
        >
          {product.name}
        </button>

        <div className="flex items-baseline gap-2">
          {product.price && (
            <span className="text-glow-cyan text-base font-semibold">
              {formatMoney(product.price)}
            </span>
          )}
          {product.compare_at_price && (
            <span className="text-xs text-zinc-500 line-through">
              {formatMoney(product.compare_at_price)}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <StockBadge inStock={product.in_stock} level={product.stock_level} />
          <button
            type="button"
            disabled={!product.in_stock}
            onClick={onAdd}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-400/5 px-3 py-1.5 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-400/15 disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-transparent disabled:text-zinc-600"
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added
              </>
            ) : (
              <>
                <ShoppingCart className="h-3.5 w-3.5" />
                Add to cart
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
