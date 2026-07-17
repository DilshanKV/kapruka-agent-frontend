import { Camera, Video, Package } from "lucide-react";
import type { ProgressStep, OrderItem, Recipient } from "@/lib/types";
import { formatDate, formatDateTime, formatAmount } from "@/lib/format";

const STATUS_STYLES: Record<string, string> = {
  received: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  confirmed:
    "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  shipped:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  delivered:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
};

export default function OrderStatus({
  order_number,
  status,
  status_display,
  order_date,
  delivery_date,
  progress,
  items,
  recipient,
  has_delivery_photo,
  has_delivery_video,
}: {
  order_number: string;
  status: string;
  status_display: string;
  order_date: string;
  delivery_date: string;
  progress: ProgressStep[];
  items: OrderItem[];
  recipient: Recipient;
  has_delivery_photo: boolean;
  has_delivery_video: boolean;
}) {
  const pill =
    STATUS_STYLES[status] ??
    "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-zinc-500" />
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            #{order_number}
          </span>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${pill}`}
        >
          {status_display}
        </span>
      </div>

      <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span>Ordered {formatDate(order_date)}</span>
        <span>Delivery {formatDate(delivery_date)}</span>
      </div>

      {/* Timeline */}
      {progress.length > 0 && (
        <ol className="flex flex-col gap-0">
          {progress.map((p, i) => (
            <li key={i} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-500" />
                {i < progress.length - 1 && (
                  <span className="w-px flex-1 bg-zinc-200 dark:bg-zinc-700" />
                )}
              </div>
              <div className="pb-3">
                <div className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  {p.step}
                </div>
                <div className="text-xs text-zinc-400">
                  {formatDateTime(p.timestamp)}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      {/* Items */}
      {items.length > 0 && (
        <div className="flex flex-col gap-1 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          {items.map((it) => (
            <div
              key={it.product_id}
              className="flex justify-between text-sm text-zinc-700 dark:text-zinc-300"
            >
              <span>
                {it.name} × {it.quantity}
              </span>
              <span>{formatAmount(it.selling_price, "LKR")}</span>
            </div>
          ))}
        </div>
      )}

      {/* Recipient */}
      <div className="rounded-lg bg-zinc-50 p-3 text-sm text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-300">
        <div className="font-medium text-zinc-800 dark:text-zinc-200">
          {recipient.name}
        </div>
        <div>{recipient.phone}</div>
        <div>
          {recipient.address}, {recipient.city}
        </div>
      </div>

      {/* Media badges */}
      {(has_delivery_photo || has_delivery_video) && (
        <div className="flex gap-2">
          {has_delivery_photo && (
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              <Camera className="h-3.5 w-3.5" /> Delivery photo
            </span>
          )}
          {has_delivery_video && (
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              <Video className="h-3.5 w-3.5" /> Delivery video
            </span>
          )}
        </div>
      )}
    </div>
  );
}
