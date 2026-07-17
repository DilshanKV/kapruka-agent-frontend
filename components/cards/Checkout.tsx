import { CreditCard, Clock } from "lucide-react";
import type { OrderSummary } from "@/lib/types";
import { formatAmount, formatDateTime } from "@/lib/format";

export default function Checkout({
  checkout_url,
  order_ref,
  expires_at,
  summary,
}: {
  checkout_url: string;
  order_ref: string;
  expires_at: string;
  summary: OrderSummary;
}) {
  const rows: { label: string; value: number }[] = [
    { label: "Items", value: summary.items_total },
    { label: "Delivery", value: summary.delivery_fee },
    { label: "Add-ons", value: summary.addons_total },
  ];

  return (
    <div className="flex flex-col gap-3 rounded-xl border-2 border-emerald-500 bg-emerald-50 p-4 dark:border-emerald-700 dark:bg-emerald-950/40">
      <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        Order ready for payment
      </div>

      <div className="flex flex-col gap-1 text-sm">
        {rows.map((r) => (
          <div
            key={r.label}
            className="flex justify-between text-zinc-600 dark:text-zinc-300"
          >
            <span>{r.label}</span>
            <span>{formatAmount(r.value, summary.currency)}</span>
          </div>
        ))}
        <div className="mt-1 flex justify-between border-t border-emerald-200 pt-2 text-base font-bold text-zinc-900 dark:border-emerald-800 dark:text-zinc-50">
          <span>Total</span>
          <span>{formatAmount(summary.grand_total, summary.currency)}</span>
        </div>
      </div>

      <a
        href={checkout_url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
      >
        <CreditCard className="h-4 w-4" />
        Pay now
      </a>

      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span>Ref: {order_ref}</span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          Expires {formatDateTime(expires_at)}
        </span>
      </div>
    </div>
  );
}
