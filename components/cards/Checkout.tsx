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
    <div className="hud-panel glow-cyan flex flex-col gap-3 rounded-xl p-4">
      <div className="text-glow-cyan text-sm font-semibold">
        Order ready for payment
      </div>

      <div className="flex flex-col gap-1 text-sm">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between text-zinc-400">
            <span>{r.label}</span>
            <span>{formatAmount(r.value, summary.currency)}</span>
          </div>
        ))}
        <div className="mt-1 flex justify-between border-t border-white/10 pt-2 text-base font-bold text-zinc-50">
          <span>Total</span>
          <span className="text-glow-cyan">
            {formatAmount(summary.grand_total, summary.currency)}
          </span>
        </div>
      </div>

      <a
        href={checkout_url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-linear-to-br from-cyan-400 to-teal-500 px-4 py-2.5 text-sm font-semibold text-[#05070e] shadow-[0_0_20px_-4px_rgba(34,211,238,0.75)] transition-opacity hover:opacity-90"
      >
        <CreditCard className="h-4 w-4" />
        Pay now
      </a>

      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span>Ref: {order_ref}</span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          Expires {formatDateTime(expires_at)}
        </span>
      </div>
    </div>
  );
}
