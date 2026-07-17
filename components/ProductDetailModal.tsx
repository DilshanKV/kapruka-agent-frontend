"use client";

import { useEffect, useState } from "react";
import { Loader2, RotateCw } from "lucide-react";
import type { ProductDetailItem } from "@/lib/types";
import { getProductDetail, isHandledMessage, mapRawDetail } from "@/lib/tools";
import Modal from "./Modal";
import ProductDetail from "./cards/ProductDetail";

/** Strip the technical `Error (code):` / `(HTTP 500)` noise from a raw message. */
function cleanError(raw: string): string {
  const cleaned = raw
    .replace(/^error\s*(\([^)]*\))?\s*:?\s*/i, "")
    .replace(/\s*\(HTTP\s*\d+\)/gi, "")
    .trim();
  return cleaned || "Couldn't load this product right now.";
}

export default function ProductDetailModal({
  productId,
  onClose,
}: {
  productId: string;
  onClose: () => void;
}) {
  const [detail, setDetail] = useState<ProductDetailItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getProductDetail(productId)
      .then((res) => {
        if (cancelled) return;
        if (isHandledMessage(res)) {
          setError(cleanError(res.message));
        } else {
          setDetail(mapRawDetail(res));
        }
      })
      .catch(() => {
        if (!cancelled)
          setError("Couldn't load this product right now. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId, reloadKey]);

  const retry = () => {
    setError(null);
    setDetail(null);
    setLoading(true);
    setReloadKey((k) => k + 1);
  };

  return (
    <Modal title={detail?.name ?? "Product details"} onClose={onClose}>
      {loading && (
        <div className="flex items-center justify-center gap-2 py-16 text-zinc-500">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading details…</span>
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-col items-center gap-4 py-12 text-center">
          <p className="max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
            {error}
          </p>
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <RotateCw className="h-4 w-4" />
            Try again
          </button>
        </div>
      )}

      {!loading && !error && detail && <ProductDetail item={detail} />}
    </Modal>
  );
}
