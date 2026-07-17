"use client";

import { useState } from "react";
import { Loader2, ShoppingCart } from "lucide-react";
import type {
  CartItem,
  CheckoutComponent,
  CreateOrderParams,
  DeliveryLocationType,
} from "@/lib/types";
import { createOrder, isHandledMessage, mapRawCheckout } from "@/lib/tools";
import { formatAmount } from "@/lib/format";
import { useCart } from "./CartContext";
import { useSavedDetails } from "./SavedDetailsContext";
import Modal from "./Modal";
import ProductImage from "./cards/ProductImage";

const LOCATION_TYPES: DeliveryLocationType[] = [
  "house",
  "apartment",
  "office",
  "other",
];

// Fallback wording for bare error codes that arrive without a description.
const ERROR_MESSAGES: Record<string, string> = {
  empty_cart: "Your cart is empty.",
  missing_field: "Some required details are missing.",
  past_delivery_date: "The delivery date can't be in the past.",
  product_not_found: "A product in your cart could not be found.",
  product_out_of_stock: "A product in your cart is out of stock.",
  city_not_deliverable: "We can't deliver to that city. Try another one.",
  date_not_deliverable: "Delivery isn't available on that date. Try another.",
};

// Turn the backend's raw error into a clear, user-facing message that states the
// exact problem — but strips the technical `Error (code):` prefix. The backend
// sends either a full string ("Error (city_not_deliverable): City is not in
// Kapruka's delivery network") or a bare code; prefer its description, and fall
// back to our wording only when no description is present.
function friendlyError(raw: string): string {
  const trimmed = raw.trim();

  // "Error (code): description" → keep the description (the exact problem).
  const withCode = trimmed.match(/^error\s*\(([^)]+)\)\s*:\s*(.+)$/i);
  if (withCode) {
    const description = withCode[2].trim();
    return description || ERROR_MESSAGES[withCode[1].trim()] || trimmed;
  }

  // Bare known code with no description.
  if (ERROR_MESSAGES[trimmed]) return ERROR_MESSAGES[trimmed];

  // Otherwise show the message, minus any leading generic "Error:" prefix.
  return trimmed.replace(/^error\s*:?\s*/i, "").trim() || trimmed;
}

function todayISO(): string {
  const d = new Date();
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60_000);
  return local.toISOString().slice(0, 10);
}

const labelCls = "text-xs font-medium text-zinc-600 dark:text-zinc-300";
const inputCls =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100";

export default function OrderFormModal({
  onClose,
  onOrderCreated,
}: {
  onClose: () => void;
  onOrderCreated: (checkout: CheckoutComponent) => void;
}) {
  const { lines, subtotal, currency, clear } = useCart();
  const { entries } = useSavedDetails();
  const minDate = todayISO();

  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [date, setDate] = useState(minDate);
  const [locationType, setLocationType] =
    useState<DeliveryLocationType>("house");
  const [instructions, setInstructions] = useState("");
  const [senderName, setSenderName] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applySaved = (id: string) => {
    const entry = entries.find((e) => e.id === id);
    if (!entry) return;
    setRecipientName(entry.recipient.name);
    setRecipientPhone(entry.recipient.phone);
    setAddress(entry.delivery.address);
    setCity(entry.delivery.city);
    setLocationType(entry.delivery.location_type);
    setInstructions(entry.delivery.instructions ?? "");
    setSenderName(entry.sender.name);
    setAnonymous(entry.sender.anonymous);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || lines.length === 0) return;
    setError(null);
    setSubmitting(true);

    const cart: CartItem[] = lines.map((l) => {
      const isCake = /^cake/i.test(l.product.id);
      return {
        product_id: l.product.id,
        quantity: l.quantity,
        ...(isCake && l.icing_text?.trim()
          ? { icing_text: l.icing_text.trim() }
          : {}),
      };
    });

    const params: CreateOrderParams = {
      cart,
      recipient: { name: recipientName.trim(), phone: recipientPhone.trim() },
      delivery: {
        address: address.trim(),
        city: city.trim(),
        date,
        location_type: locationType,
        ...(instructions.trim() ? { instructions: instructions.trim() } : {}),
      },
      sender: { name: senderName.trim(), anonymous },
      ...(giftMessage.trim() ? { gift_message: giftMessage.trim() } : {}),
      currency,
    };

    try {
      const res = await createOrder(params);
      if (isHandledMessage(res)) {
        setError(friendlyError(res.message));
        return;
      }
      onOrderCreated(mapRawCheckout(res));
      clear();
      onClose();
    } catch {
      setError("Something went wrong creating the order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title="Checkout" onClose={onClose}>
      {/* Cart summary */}
      <div className="mb-4 flex flex-col gap-2 rounded-lg border border-zinc-200 p-2 dark:border-zinc-700">
        {lines.map((l) => (
          <div key={l.product.id} className="flex items-center gap-3">
            <ProductImage
              src={l.product.image_url}
              alt={l.product.name}
              className="h-10 w-10 shrink-0 rounded-md object-cover"
            />
            <div className="min-w-0 flex-1 truncate text-sm text-zinc-800 dark:text-zinc-200">
              {l.product.name}
              <span className="text-zinc-400"> × {l.quantity}</span>
            </div>
            {l.product.price && (
              <span className="shrink-0 text-sm text-zinc-500">
                {formatAmount(
                  l.product.price.amount * l.quantity,
                  l.product.price.currency
                )}
              </span>
            )}
          </div>
        ))}
        <div className="flex justify-between border-t border-zinc-200 pt-2 text-sm font-medium text-zinc-900 dark:border-zinc-700 dark:text-zinc-100">
          <span>Subtotal (estimated)</span>
          <span>{formatAmount(subtotal, currency)}</span>
        </div>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        {/* Use saved details */}
        {entries.length > 0 && (
          <label className="flex flex-col gap-1">
            <span className={labelCls}>Use saved details</span>
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) applySaved(e.target.value);
              }}
              className={inputCls}
            >
              <option value="">Select saved details…</option>
              {entries.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.label || entry.recipient.name}
                </option>
              ))}
            </select>
          </label>
        )}

        {/* Recipient */}
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-400">
            Recipient
          </legend>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className={labelCls}>Name</span>
              <input
                type="text"
                required
                maxLength={80}
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className={labelCls}>Phone</span>
              <input
                type="tel"
                required
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="+94771234567"
                className={inputCls}
              />
            </label>
          </div>
        </fieldset>

        {/* Delivery */}
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-400">
            Delivery
          </legend>
          <label className="flex flex-col gap-1">
            <span className={labelCls}>Address</span>
            <input
              type="text"
              required
              maxLength={250}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={inputCls}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className={labelCls}>City</span>
              <input
                type="text"
                required
                maxLength={100}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Colombo 03"
                className={inputCls}
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className={labelCls}>Delivery date</span>
              <input
                type="date"
                required
                min={minDate}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputCls}
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className={labelCls}>Location type</span>
              <select
                value={locationType}
                onChange={(e) =>
                  setLocationType(e.target.value as DeliveryLocationType)
                }
                className={inputCls}
              >
                {LOCATION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t[0].toUpperCase() + t.slice(1)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className={labelCls}>Instructions (optional)</span>
              <input
                type="text"
                maxLength={250}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className={inputCls}
              />
            </label>
          </div>
        </fieldset>

        {/* Sender */}
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-400">
            Sender
          </legend>
          <label className="flex flex-col gap-1">
            <span className={labelCls}>Your name</span>
            <input
              type="text"
              required
              maxLength={80}
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className={inputCls}
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
            />
            Send anonymously
          </label>
        </fieldset>

        {/* Gift message */}
        <label className="flex flex-col gap-1">
          <span className={labelCls}>Gift message (optional)</span>
          <textarea
            maxLength={300}
            rows={2}
            value={giftMessage}
            onChange={(e) => setGiftMessage(e.target.value)}
            className={inputCls}
          />
        </label>

        {error && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || lines.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-zinc-300 dark:disabled:bg-zinc-700"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShoppingCart className="h-4 w-4" />
            )}
            {submitting ? "Creating order…" : "Create order"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
