import type { Money } from "./types";

/** Format a Money value like "LKR 9,800". Falls back gracefully on nulls. */
export function formatMoney(money: Money | null | undefined): string {
  if (!money) return "";
  return formatAmount(money.amount, money.currency);
}

export function formatAmount(amount: number, currency: string): string {
  const n = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(
    amount
  );
  return `${currency} ${n}`;
}

/** Format an ISO / date string into a short readable date; returns input on failure. */
export function formatDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Format an ISO timestamp into date + time; returns input on failure. */
export function formatDateTime(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
