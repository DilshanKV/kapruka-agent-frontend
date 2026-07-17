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
    <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
      <span className="text-sm text-zinc-700 dark:text-zinc-300">
        Complete your order below.
      </span>
      <button
        type="button"
        onClick={openCheckout}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-emerald-700"
      >
        <ShoppingCart className="h-3.5 w-3.5" />
        Checkout
      </button>
    </div>
  );
}
