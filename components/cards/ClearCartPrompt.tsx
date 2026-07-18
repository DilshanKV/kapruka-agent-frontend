"use client";

import { Trash2 } from "lucide-react";

/**
 * Confirmation shown when the agent cleared the cart (`clear_cart` component).
 * Presentational only — the actual clear is applied once in ChatWindow when the
 * response arrives, so re-rendering history never wipes a rebuilt cart.
 */
export default function ClearCartPrompt() {
  return (
    <div className="hud-panel flex items-center gap-2 rounded-xl border border-white/10 p-3 text-sm text-zinc-300">
      <Trash2 className="h-4 w-4 text-zinc-500" />
      Your cart has been cleared.
    </div>
  );
}
