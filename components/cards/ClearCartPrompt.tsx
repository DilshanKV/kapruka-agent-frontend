"use client";

import { Trash2 } from "lucide-react";

/**
 * Confirmation shown when the agent cleared the cart (`clear_cart` component).
 * Presentational only — the actual clear is applied once in ChatWindow when the
 * response arrives, so re-rendering history never wipes a rebuilt cart.
 */
export default function ClearCartPrompt() {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white p-3 text-sm text-zinc-600 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
      <Trash2 className="h-4 w-4 text-zinc-400" />
      Your cart has been cleared.
    </div>
  );
}
