"use client";

import { useState } from "react";
import type { ProductDetailItem } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { ShoppingCart, Check, ExternalLink } from "lucide-react";
import { useCart } from "../CartContext";
import ProductImage from "./ProductImage";
import StockBadge from "./StockBadge";

export default function ProductDetail({
  item,
}: {
  item: ProductDetailItem;
}) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  const onAdd = () => {
    add(item);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };
  const gallery = item.images?.length ? item.images : item.image_url ? [item.image_url] : [];
  const [active, setActive] = useState(0);
  const [variantId, setVariantId] = useState(item.variants?.[0]?.id ?? null);
  const selectedVariant = item.variants?.find((v) => v.id === variantId);
  const price = selectedVariant?.price ?? item.price;

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 sm:flex-row">
      {/* Gallery */}
      <div className="flex flex-col gap-2 sm:w-56 sm:shrink-0">
        <ProductImage
          src={gallery[active] ?? null}
          alt={item.name}
          className="aspect-square w-full rounded-lg object-cover"
        />
        {gallery.length > 1 && (
          <div className="flex gap-2 overflow-x-auto">
            {gallery.map((src, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActive(i)}
                className={`h-14 w-14 shrink-0 overflow-hidden rounded-md border-2 ${
                  i === active
                    ? "border-emerald-600"
                    : "border-transparent opacity-70"
                }`}
              >
                <ProductImage
                  src={src}
                  alt={`${item.name} ${i + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col gap-3">
        <div>
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {item.name}
          </h3>
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              View on Kapruka
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        <div className="flex items-baseline gap-2">
          {price && (
            <span className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
              {formatMoney(price)}
            </span>
          )}
          {item.compare_at_price && (
            <span className="text-sm text-zinc-400 line-through">
              {formatMoney(item.compare_at_price)}
            </span>
          )}
          <StockBadge inStock={item.in_stock} level={item.stock_level} />
        </div>

        {item.description && (
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            {item.description}
          </p>
        )}

        {/* Variant selector */}
        {item.variants?.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {item.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVariantId(v.id)}
                disabled={!v.in_stock}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  v.id === variantId
                    ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                    : "border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                {v.name}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          disabled={!item.in_stock}
          onClick={onAdd}
          className="mt-1 inline-flex w-fit items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500 dark:disabled:bg-zinc-700"
        >
          {added ? (
            <>
              <Check className="h-4 w-4" />
              Added to cart
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              Add to cart
            </>
          )}
        </button>
      </div>
    </div>
  );
}
