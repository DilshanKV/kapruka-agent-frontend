"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

/**
 * Product image with a graceful placeholder when `src` is null or fails to load.
 * Uses a plain <img> so any product image host works without next.config setup.
 */
export default function ProductImage({
  src,
  alt,
  className = "",
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-zinc-100 text-zinc-400 dark:bg-zinc-800 ${className}`}
        aria-label="No image available"
      >
        <ImageOff className="h-8 w-8" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
