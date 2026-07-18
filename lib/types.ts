// TypeScript types mirroring the backend contract in docs/API.md.

export interface Money {
  amount: number;
  currency: string;
}

export interface OrderAction {
  type: "order";
  label: string;
  product_id: string;
}

export interface ProductCard {
  id: string;
  name: string;
  summary: string | null;
  price: Money | null;
  compare_at_price: Money | null;
  image_url: string | null;
  url: string;
  in_stock: boolean;
  stock_level: "low" | "medium" | "high";
  actions: OrderAction[];
}

export interface Variant {
  id: string;
  name: string;
  sku: string;
  price: Money;
  in_stock: boolean;
  stock_level: string;
  attributes: Record<string, string>;
}

export type ProductDetailItem = ProductCard & {
  images: string[];
  description: string;
  variants: Variant[];
};

export interface OrderSummary {
  items_total: number;
  delivery_fee: number;
  addons_total: number;
  grand_total: number;
  currency: string;
}

export interface ProgressStep {
  step: string;
  timestamp: string;
}

export interface OrderItem {
  product_id: string;
  name: string;
  quantity: number;
  selling_price: number;
}

export interface Recipient {
  name: string;
  phone: string;
  address: string;
  city: string;
}

export interface AppliedFilters {
  q?: string;
  limit?: number;
  in_stock_only?: boolean;
}

export type Component =
  | {
      type: "product_list";
      items: ProductCard[];
      next_cursor: string | null;
      applied_filters?: AppliedFilters | null;
    }
  | { type: "product_detail"; item: ProductDetailItem }
  | { type: "order_form"; item?: ProductCard }
  | { type: "add_to_cart"; items: ProductCard[] }
  | { type: "clear_cart" }
  | { type: "category_list"; items: { name: string; url: string }[] }
  | { type: "city_list"; items: { name: string; aliases: string[] }[] }
  | {
      type: "delivery_info";
      city: string;
      checked_date: string;
      available: boolean;
      rate: number;
      currency: string;
      reason: string | null;
      next_available_date: string | null;
      perishable_warning: string | null;
    }
  | {
      type: "checkout";
      checkout_url: string;
      order_ref: string;
      expires_at: string;
      summary: OrderSummary;
    }
  | {
      type: "order_status";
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
    };

export interface ChatResponse {
  thread_id: string;
  reply: string;
  components: Component[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string; // user text, or assistant `reply`
  components?: Component[]; // assistant only
  error?: boolean; // assistant error bubble
  createdAt?: number; // epoch ms, stamped when appended
}

/** A stored conversation (chat history entry). */
export interface Conversation {
  id: string;
  title: string;
  threadId: string | null;
  messages: ChatMessage[];
  updatedAt: number;
}

/** A saved, reusable set of order details (address-book entry). */
export interface SavedDetail {
  id: string;
  label: string;
  recipient: { name: string; phone: string };
  delivery: {
    address: string;
    city: string;
    location_type: DeliveryLocationType;
    instructions?: string;
  };
  sender: { name: string; anonymous: boolean };
}

// Narrowed helpers for the discriminated union.
export type CheckoutComponent = Extract<Component, { type: "checkout" }>;
export type ProductListComponent = Extract<Component, { type: "product_list" }>;

// ── Direct tool endpoints (POST /tools/*) ──────────────────────────────────
// These return the tool's RAW JSON, not the typed `components` shape. Fields
// overlap the component shapes but must be mapped. Kept loose/defensive since
// the raw item shape isn't fully enumerated in API.md.

/** A tool that ran but returned a plain message (empty/handled result). */
export interface HandledMessage {
  message: string;
}

export type RawProduct = Partial<ProductCard> & { id: string };

export interface RawSearchResponse {
  results: RawProduct[];
  next_cursor: string | null;
  applied_filters?: AppliedFilters | null;
}

export type RawProductDetail = RawProduct & {
  images?: string[];
  description?: string | null;
  variants?: Variant[];
};

/** kapruka_create_order returns exactly the checkout payload (minus `type`). */
export type RawOrderResult = Omit<CheckoutComponent, "type">;

// ── create_order request params (nested) ───────────────────────────────────

export interface CartItem {
  product_id: string;
  quantity: number;
  icing_text?: string;
}

/** A client-side cart line (frontend-only; flattened to CartItem at checkout). */
export interface CartLine {
  product: ProductCard;
  quantity: number;
  icing_text?: string;
}

export interface CreateOrderRecipient {
  name: string;
  phone: string;
}

export type DeliveryLocationType = "house" | "apartment" | "office" | "other";

export interface CreateOrderDelivery {
  address: string;
  city: string;
  date: string; // YYYY-MM-DD
  location_type: DeliveryLocationType;
  instructions?: string;
}

export interface CreateOrderSender {
  name: string;
  anonymous: boolean;
}

export interface CreateOrderParams {
  cart: CartItem[];
  recipient: CreateOrderRecipient;
  delivery: CreateOrderDelivery;
  sender: CreateOrderSender;
  gift_message?: string;
  currency?: string;
}

export interface SearchProductsParams {
  q: string;
  category?: string;
  limit?: number;
  cursor?: string | null;
  currency?: string;
  min_price?: number;
  max_price?: number;
  in_stock_only?: boolean;
  sort?: "relevance" | "price_asc" | "price_desc" | "newest" | "bestseller";
  include_stubs?: boolean;
}
