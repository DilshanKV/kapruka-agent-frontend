"use client";

import { useState } from "react";
import type { ProductCard as ProductCardType } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { ShoppingCart, Check } from "lucide-react";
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

  const onAdd = () => {
    add(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-zinc-700 dark:bg-zinc-900">
      <button
        type="button"
        onClick={() => openProductDetail(product.id)}
        className="block cursor-pointer text-left"
      >
        <ProductImage
          src={product.image_url}
          alt={product.name}
          className="h-40 w-full object-cover"
        />
      </button>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <button
          type="button"
          onClick={() => openProductDetail(product.id)}
          className="line-clamp-2 cursor-pointer text-left text-sm font-medium text-zinc-900 hover:text-emerald-700 dark:text-zinc-100 dark:hover:text-emerald-400"
        >
          {product.name}
        </button>

        <div className="flex items-baseline gap-2">
          {product.price && (
            <span className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
              {formatMoney(product.price)}
            </span>
          )}
          {product.compare_at_price && (
            <span className="text-xs text-zinc-400 line-through">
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500 dark:disabled:bg-zinc-700"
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
