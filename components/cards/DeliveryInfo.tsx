import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { formatAmount, formatDate } from "@/lib/format";

export default function DeliveryInfo({
  city,
  checked_date,
  available,
  rate,
  currency,
  reason,
  next_available_date,
  perishable_warning,
}: {
  city: string;
  checked_date: string;
  available: boolean;
  rate: number;
  currency: string;
  reason: string | null;
  next_available_date: string | null;
  perishable_warning: string | null;
}) {
  return (
    <div
      className={`flex flex-col gap-2 rounded-xl border p-4 ${
        available
          ? "border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40"
          : "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/40"
      }`}
    >
      <div className="flex items-center gap-2">
        {available ? (
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
        ) : (
          <XCircle className="h-5 w-5 text-red-600" />
        )}
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
          {available ? "Delivery available" : "Not available"} — {city}
        </span>
      </div>

      <div className="text-sm text-zinc-600 dark:text-zinc-300">
        Checked for {formatDate(checked_date)}
      </div>

      {available ? (
        <div className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Delivery fee: {formatAmount(rate, currency)}
        </div>
      ) : (
        <>
          {reason && (
            <div className="text-sm text-red-700 dark:text-red-300">{reason}</div>
          )}
          {next_available_date && (
            <div className="text-sm text-zinc-700 dark:text-zinc-300">
              Next available: {formatDate(next_available_date)}
            </div>
          )}
        </>
      )}

      {perishable_warning && (
        <div className="mt-1 flex items-start gap-2 rounded-lg bg-amber-100 p-2 text-xs text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{perishable_warning}</span>
        </div>
      )}
    </div>
  );
}
