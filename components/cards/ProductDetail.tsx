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
    <div className="flex flex-col gap-4 sm:flex-row">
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
                    ? "border-cyan-400"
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
          <h3 className="text-lg font-semibold text-zinc-100">{item.name}</h3>
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:underline"
            >
              View on Kapruka
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        <div className="flex items-baseline gap-2">
          {price && (
            <span className="text-glow-cyan text-xl font-bold">
              {formatMoney(price)}
            </span>
          )}
          {item.compare_at_price && (
            <span className="text-sm text-zinc-500 line-through">
              {formatMoney(item.compare_at_price)}
            </span>
          )}
          <StockBadge inStock={item.in_stock} level={item.stock_level} />
        </div>

        {item.description && (
          <p className="text-sm leading-relaxed text-zinc-400">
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
                    ? "border-cyan-400/60 bg-cyan-400/10 text-cyan-300"
                    : "border-white/10 text-zinc-300 hover:bg-white/5"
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
          className="mt-1 inline-flex w-fit items-center gap-2 rounded-lg bg-linear-to-br from-cyan-400 to-teal-500 px-4 py-2 text-sm font-medium text-[#05070e] shadow-[0_0_16px_-4px_rgba(34,211,238,0.7)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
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
