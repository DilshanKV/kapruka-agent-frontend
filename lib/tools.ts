// Direct tool endpoints (POST /tools/{name}) — bypass the LLM agent for
// deterministic, button/form-driven actions. See docs/API.md §"Direct tool
// endpoints". Responses are the tool's RAW JSON, mapped here to our typed shapes.

import type {
  CheckoutComponent,
  CreateOrderParams,
  HandledMessage,
  ProductCard,
  ProductDetailItem,
  RawOrderResult,
  RawProduct,
  RawProductDetail,
  RawSearchResponse,
  SearchProductsParams,
  Variant,
} from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/** A tool that ran but returned a plain `{ message }` (empty/handled result). */
export function isHandledMessage(res: unknown): res is HandledMessage {
  return (
    typeof res === "object" &&
    res !== null &&
    "message" in res &&
    typeof (res as HandledMessage).message === "string"
  );
}

/**
 * Call one MCP tool directly. Returns either the tool's raw JSON (`T`) or a
 * `{ message }` handled-result. Throws only on real HTTP failures (non-200).
 */
export async function callTool<T = unknown>(
  tool: string,
  params: Record<string, unknown>
): Promise<T | HandledMessage> {
  const res = await fetch(`${BASE}/tools/${tool}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ params }),
  });
  if (!res.ok) {
    throw new Error(`Tool ${tool} failed: ${res.status}`);
  }
  return res.json() as Promise<T | HandledMessage>;
}

// ── Typed tool wrappers ────────────────────────────────────────────────────

export function searchProducts(
  params: SearchProductsParams
): Promise<RawSearchResponse | HandledMessage> {
  return callTool<RawSearchResponse>("kapruka_search_products", { ...params });
}

export function getProductDetail(
  productId: string,
  currency?: string
): Promise<RawProductDetail | HandledMessage> {
  return callTool<RawProductDetail>("kapruka_get_product", {
    product_id: productId,
    ...(currency ? { currency } : {}),
  });
}

export function createOrder(
  params: CreateOrderParams
): Promise<RawOrderResult | HandledMessage> {
  return callTool<RawOrderResult>("kapruka_create_order", {
    ...params,
  } as unknown as Record<string, unknown>);
}

// ── Mappers: raw tool JSON → typed component shapes ─────────────────────────

const ORDER_LABEL = "Place order";

/** Map a raw search/detail product into our ProductCard, synthesizing actions. */
export function mapRawProduct(raw: RawProduct): ProductCard {
  return {
    id: raw.id,
    name: raw.name ?? "",
    summary: raw.summary ?? null,
    price: raw.price ?? null,
    compare_at_price: raw.compare_at_price ?? null,
    image_url: raw.image_url ?? null,
    url: raw.url ?? "",
    in_stock: raw.in_stock ?? true,
    stock_level: raw.stock_level ?? "medium",
    actions:
      raw.actions && raw.actions.length > 0
        ? raw.actions
        : [{ type: "order", label: ORDER_LABEL, product_id: raw.id }],
  };
}

export function mapRawProducts(raws: RawProduct[] | undefined): ProductCard[] {
  return (raws ?? []).map(mapRawProduct);
}

export function mapRawDetail(raw: RawProductDetail): ProductDetailItem {
  const base = mapRawProduct(raw);
  const variants: Variant[] = raw.variants ?? [];
  return {
    ...base,
    images: raw.images ?? (base.image_url ? [base.image_url] : []),
    description: raw.description ?? base.summary ?? "",
    variants,
  };
}

/** create_order returns the checkout payload verbatim; just tag the type. */
export function mapRawCheckout(raw: RawOrderResult): CheckoutComponent {
  return { type: "checkout", ...raw };
}
