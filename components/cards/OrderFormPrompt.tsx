"use client";

import { ShoppingCart } from "lucide-react";
import { useChatActions } from "../ChatActionsContext";

/**
 * Shown when the agent signals order/checkout intent (`order_form` component).
 * Presentational only — the checkout form is auto-opened once in ChatWindow when
 * the response arrives; this card lets the user reopen it if dismissed.
 */
export default function OrderFormPrompt() {
  const { openCheckout } = useChatActions();

  return (
    <div className="hud-panel glow-cyan flex items-center justify-between gap-3 rounded-xl p-3">
      <span className="text-sm text-zinc-300">Complete your order below.</span>
      <button
        type="button"
        onClick={openCheckout}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-linear-to-br from-cyan-400 to-teal-500 px-3 py-2 text-xs font-medium text-[#05070e] shadow-[0_0_14px_-4px_rgba(34,211,238,0.7)] transition-opacity hover:opacity-90"
      >
        <ShoppingCart className="h-3.5 w-3.5" />
        Checkout
      </button>
    </div>
  );
}
