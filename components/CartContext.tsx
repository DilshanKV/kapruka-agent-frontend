"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import type { CartLine, ProductCard } from "@/lib/types";

const STORAGE_KEY = "kapruka_cart";
const MAX_LINES = 30;
const MAX_QTY = 99;

type Action =
  | { type: "add"; product: ProductCard }
  | { type: "remove"; productId: string }
  | { type: "setQuantity"; productId: string; quantity: number }
  | { type: "setIcingText"; productId: string; icingText: string }
  | { type: "clear" }
  | { type: "hydrate"; lines: CartLine[] };

const clampQty = (n: number) => Math.max(1, Math.min(MAX_QTY, Math.floor(n)));

function reducer(lines: CartLine[], action: Action): CartLine[] {
  switch (action.type) {
    case "hydrate":
      return action.lines;
    case "add": {
      const existing = lines.find((l) => l.product.id === action.product.id);
      if (existing) {
        return lines.map((l) =>
          l.product.id === action.product.id
            ? { ...l, quantity: clampQty(l.quantity + 1) }
            : l
        );
      }
      if (lines.length >= MAX_LINES) return lines; // cap
      return [...lines, { product: action.product, quantity: 1 }];
    }
    case "remove":
      return lines.filter((l) => l.product.id !== action.productId);
    case "setQuantity":
      return lines.map((l) =>
        l.product.id === action.productId
          ? { ...l, quantity: clampQty(action.quantity) }
          : l
      );
    case "setIcingText":
      return lines.map((l) =>
        l.product.id === action.productId
          ? { ...l, icing_text: action.icingText }
          : l
      );
    case "clear":
      return [];
    default:
      return lines;
  }
}

export interface CartApi {
  lines: CartLine[];
  count: number;
  subtotal: number;
  currency: string;
  atCapacity: boolean;
  add: (product: ProductCard) => void;
  remove: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  setIcingText: (productId: string, icingText: string) => void;
  clear: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartApi | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, dispatch] = useReducer(reducer, []);
  const [isOpen, setIsOpen] = useState(false);
  const firstPersist = useRef(true);

  // Load persisted cart once on mount.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "hydrate", lines: JSON.parse(raw) as CartLine[] });
    } catch {
      // ignore malformed/unavailable storage
    }
  }, []);

  // Persist on change. Skip the very first run so the initial empty state can't
  // overwrite a stored cart before hydration is applied.
  useEffect(() => {
    if (firstPersist.current) {
      firstPersist.current = false;
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // ignore
    }
  }, [lines]);

  const api = useMemo<CartApi>(() => {
    const count = lines.reduce((n, l) => n + l.quantity, 0);
    const subtotal = lines.reduce(
      (sum, l) => sum + (l.product.price?.amount ?? 0) * l.quantity,
      0
    );
    const currency = lines.find((l) => l.product.price)?.product.price?.currency ?? "LKR";
    return {
      lines,
      count,
      subtotal,
      currency,
      atCapacity: lines.length >= MAX_LINES,
      add: (product) => dispatch({ type: "add", product }),
      remove: (productId) => dispatch({ type: "remove", productId }),
      setQuantity: (productId, quantity) =>
        dispatch({ type: "setQuantity", productId, quantity }),
      setIcingText: (productId, icingText) =>
        dispatch({ type: "setIcingText", productId, icingText }),
      clear: () => dispatch({ type: "clear" }),
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
    };
  }, [lines, isOpen]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart(): CartApi {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
