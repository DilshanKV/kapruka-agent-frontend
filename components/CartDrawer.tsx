"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { formatAmount } from "@/lib/format";
import { useCart } from "./CartContext";
import ProductImage from "./cards/ProductImage";

export default function CartDrawer({ onCheckout }: { onCheckout: () => void }) {
  const {
    lines,
    count,
    subtotal,
    currency,
    isOpen,
    closeCart,
    remove,
    setQuantity,
    setIcingText,
  } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, closeCart]);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 bg-black/50"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeCart();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-xl dark:bg-zinc-900"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <ShoppingCart className="h-4 w-4" />
            Your cart{count > 0 ? ` (${count})` : ""}
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-zinc-400">
              <ShoppingCart className="h-10 w-10" />
              <p className="text-sm">Your cart is empty.</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {lines.map((line) => {
                const isCake = /^cake/i.test(line.product.id);
                const lineTotal =
                  (line.product.price?.amount ?? 0) * line.quantity;
                return (
                  <li
                    key={line.product.id}
                    className="flex gap-3 rounded-xl border border-zinc-200 p-2 dark:border-zinc-700"
                  >
                    <ProductImage
                      src={line.product.image_url}
                      alt={line.product.name}
                      className="h-16 w-16 shrink-0 rounded-md object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="line-clamp-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {line.product.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => remove(line.product.id)}
                          aria-label="Remove"
                          className="shrink-0 text-zinc-400 transition-colors hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {isCake && (
                        <input
                          type="text"
                          maxLength={120}
                          value={line.icing_text ?? ""}
                          onChange={(e) =>
                            setIcingText(line.product.id, e.target.value)
                          }
                          placeholder="Icing text (optional)"
                          className="w-full rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-900 outline-none focus:border-emerald-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
                        />
                      )}

                      <div className="mt-auto flex items-center justify-between">
                        {/* Qty stepper */}
                        <div className="inline-flex items-center rounded-lg border border-zinc-300 dark:border-zinc-600">
                          <button
                            type="button"
                            onClick={() =>
                              setQuantity(line.product.id, line.quantity - 1)
                            }
                            disabled={line.quantity <= 1}
                            aria-label="Decrease quantity"
                            className="inline-flex h-7 w-7 items-center justify-center text-zinc-600 transition-colors hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm text-zinc-900 dark:text-zinc-100">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setQuantity(line.product.id, line.quantity + 1)
                            }
                            disabled={line.quantity >= 99}
                            aria-label="Increase quantity"
                            className="inline-flex h-7 w-7 items-center justify-center text-zinc-600 transition-colors hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        {line.product.price && (
                          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            {formatAmount(lineTotal, line.product.price.currency)}
                          </span>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {lines.length > 0 && (
          <div className="shrink-0 border-t border-zinc-200 p-4 dark:border-zinc-800">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-zinc-500 dark:text-zinc-400">
                Subtotal (estimated)
              </span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-50">
                {formatAmount(subtotal, currency)}
              </span>
            </div>
            <button
              type="button"
              onClick={onCheckout}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              Checkout
            </button>
            <p className="mt-2 text-center text-xs text-zinc-400">
              Delivery fee &amp; final total calculated at checkout.
            </p>
          </div>
        )}
      </aside>
    </div>,
    document.body
  );
}
