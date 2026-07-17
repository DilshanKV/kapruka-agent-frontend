# Kapruka Chatbot — Backend API

REST API for the FastAPI backend that fronts a Gemini + LangGraph agent connected
to the remote Kapruka MCP server. The agent freely decides which Kapruka tools to
call per message (search, product details, delivery check, order, tracking) and
returns a text reply plus structured UI components.

- **Base URL (dev):** `http://localhost:8000`
- **Content-Type:** `application/json`
- **Auth:** none (dev). Add your own before deploying.
- **CORS:** all origins allowed in dev (`app.py`). Restrict `allow_origins` for production.

---

## Concepts

### Conversations & memory (`thread_id`)
Each conversation is identified by a `thread_id`. The agent remembers everything
said under a given `thread_id`.

- **First message:** omit `thread_id` (send `null` or leave it out). The response
  returns a freshly generated `thread_id`.
- **Every following message:** send that same `thread_id` so the agent keeps context
  (e.g. "order the second one" refers to a prior search).
- Memory currently lives in server RAM (`InMemorySaver`) — it is **lost on server
  restart**. Swap to a persistent checkpointer (SQLite/Postgres) for durability.

### Reply vs components
Every response has two parts:
- `reply` — natural-language answer. **Render as Markdown** (it contains links/bold).
- `components` — typed UI widgets built from the tools the agent used *this turn*.
  A single turn may produce zero, one, or several components.

### Actions (buttons)
Component actions (e.g. a product's "Place order" button) are **not** separate API
calls. Clicking one simply sends another `POST /chat` message (with the same
`thread_id`) whose text expresses the intent, e.g. `"I want to order CAKE00KA001915"`.
The agent stays in control of the flow.

---

## Endpoints

### `POST /chat`
Send a user message; get the assistant's reply and UI components.

**Request body**

| Field | Type | Required | Description |
|---|---|---|---|
| `message` | string | yes | The user's message. |
| `thread_id` | string \| null | no | Conversation id. Omit/`null` to start a new conversation. |

```json
{
  "message": "find me a chocolate cake under 12000 LKR",
  "thread_id": null
}
```

**Response `200`**

| Field | Type | Description |
|---|---|---|
| `thread_id` | string | Conversation id — send it back on the next request. |
| `reply` | string | Assistant text (Markdown). |
| `components` | array | Typed UI components (see below). Possibly empty. |

```json
{
  "thread_id": "a862a6c7-2f1e-4d0a-9c3b-1e77b0f4b2aa",
  "reply": "Here are some chocolate cakes under 12,000 LKR:",
  "components": [
    {
      "type": "product_list",
      "next_cursor": null,
      "items": [
        {
          "id": "CAKE00KA001915",
          "name": "Gentleman's Chocolate Reserve Cake With Ferrero Rochers",
          "summary": "A decadent chocolate cake ...",
          "price": { "amount": 9800, "currency": "LKR" },
          "compare_at_price": null,
          "image_url": "https://static2.kapruka.com/.../cake.jpg",
          "url": "https://www.kapruka.com/buyonline/...",
          "in_stock": true,
          "stock_level": "low",
          "actions": [
            { "type": "order", "label": "Place order", "product_id": "CAKE00KA001915" }
          ]
        }
      ]
    }
  ]
}
```

### `GET /health`
Liveness check.

```json
{ "status": "ok" }
```

---

## Direct tool endpoints (no agent)

`POST /chat` routes through the LLM agent, which *decides* what to do. For
**deterministic UI actions** — a category chip, "load more" pagination, a
structured order form, refreshing order status — you don't need reasoning, so you
can call an MCP tool directly. This skips the LLM entirely: no latency, no cost, no
quota usage, fully predictable output.

Both paths hit the same MCP tools; pick per interaction:
- **`/chat`** — free-form, conversational ("find me something nice for mum under 5000").
- **`/tools/*`** — exact, button/form-driven actions.

### `GET /tools`
List the available MCP tools and their input schemas (handy for building forms).

```json
[
  { "name": "kapruka_search_products", "description": "...", "input_schema": { "...": "..." } }
]
```

### `POST /tools/{tool_name}`
Call one tool directly and get its **raw structured JSON** (the tool's native
output — see [mcp-tools.html](./mcp-tools.html) for every tool's params & shape).
`response_format` is forced to `json` server-side, so you never pass it.

**Request body**

| Field | Type | Required | Description |
|---|---|---|---|
| `params` | object | yes | The tool's arguments. Shape depends on the tool. |

```
POST /tools/kapruka_search_products
{ "params": { "q": "chocolate cake", "limit": 5, "max_price": 12000 } }
```

**Response `200`** — the tool's own JSON, e.g. for `kapruka_search_products`:

```json
{ "results": [ { "id": "...", "name": "...", "price": {"amount": 9800, "currency": "LKR"}, "...": "..." } ],
  "next_cursor": null,
  "applied_filters": { "q": "chocolate cake", "limit": 5, "in_stock_only": false } }
```

**Behavior & errors**
- Unknown `tool_name` → `404`.
- A tool that ran but returned a plain message (e.g. `"No products found for '...'"`
  or `"Error: ..."`) comes back as `{ "message": "<text>" }` at `200` — so you can
  tell "empty/handled result" apart from a real HTTP failure.
- Malformed body (missing `params`) → `422`.

> **Note:** unlike `/chat`, these endpoints return the tool's *raw* shape, **not** the
> typed `components` shape. The two share most fields (see the component reference
> below), but map accordingly on the frontend.

> **Auth:** like `/chat`, these are unauthenticated in dev. Because `kapruka_create_order`
> and `kapruka_track_order` are directly reachable here, add auth before deploying.
> (`create_order` is server-side rate-limited to 30/hr per IP.)

### Tool input parameters

Every call is `POST /tools/{tool_name}` with a body of `{ "params": { ... } }`.
The fields below go **inside `params`**. `response_format` is always forced to
`json` server-side, so never send it. Currency-bearing tools accept `LKR` (default),
`USD`, `GBP`, `AUD`, `CAD`, `EUR`.

#### `kapruka_search_products`
Search the catalog. Returns `{ results, next_cursor, applied_filters }`.

| Param | Type | Required | Default | Notes |
|---|---|---|---|---|
| `q` | string | **yes** | — | Query, 3–200 chars, must contain real terms (pure stopwords rejected). |
| `category` | string | no | `null` | Category name filter, case-insensitive (e.g. `"Flowers"`). |
| `limit` | integer | no | `10` | 1–50. |
| `cursor` | string | no | `null` | `next_cursor` from a previous response (pagination capped at 3 pages). |
| `currency` | string | no | `"LKR"` | Pricing currency. |
| `min_price` | number | no | `null` | Inclusive, in the requested currency (≥0). |
| `max_price` | number | no | `null` | Inclusive, in the requested currency (≥0). |
| `in_stock_only` | boolean | no | `false` | Only in-stock items. |
| `sort` | string | no | `"relevance"` | `relevance` \| `price_asc` \| `price_desc` \| `newest` \| `bestseller`. |
| `include_stubs` | boolean | no | `false` | Include CATSYM category landing pages (price 0). |

```
POST /tools/kapruka_search_products
{ "params": { "q": "birthday cake", "category": "Cakes", "max_price": 8000, "sort": "price_asc", "limit": 12 } }
```

#### `kapruka_get_product`
Full detail for one product by ID.

| Param | Type | Required | Default | Notes |
|---|---|---|---|---|
| `product_id` | string | **yes** | — | 3–80 chars (e.g. `"cake00ka002034"`). IDs starting `CATSYM` are category pages, flagged in the response. |
| `currency` | string | no | `"LKR"` | Pricing currency. |
| `type` | string | no | `null` | Rare type hint (e.g. `"specialgifts"`). |

```
POST /tools/kapruka_get_product
{ "params": { "product_id": "cake00ka002034", "currency": "USD" } }
```

#### `kapruka_list_categories`
Top-level categories with browse URLs.

| Param | Type | Required | Default | Notes |
|---|---|---|---|---|
| `depth` | integer | no | `1` | Sub-category levels to include, 1 or 2. |

```
POST /tools/kapruka_list_categories
{ "params": { "depth": 2 } }
```

#### `kapruka_list_delivery_cities`
Find/search deliverable Sri Lankan cities. Returns canonical `name`s to feed into
`kapruka_check_delivery` / `create_order`.

| Param | Type | Required | Default | Notes |
|---|---|---|---|---|
| `query` | string | no | `null` | Partial match on name/aliases, ≤50 chars. **Pass it** — omitting it just returns 25 alphabetically. |
| `limit` | integer | no | `25` | 1–50. |

```
POST /tools/kapruka_list_delivery_cities
{ "params": { "query": "colombo", "limit": 30 } }
```

#### `kapruka_check_delivery`
Feasibility + flat fee for a city/date.

| Param | Type | Required | Default | Notes |
|---|---|---|---|---|
| `city` | string | **yes** | — | Canonical name, 2–100 chars (e.g. `"Colombo 03"`, `"Galle"`). |
| `delivery_date` | string | no | today (LK) | `YYYY-MM-DD`, Sri Lanka time. |
| `product_id` | string | no | `null` | If a perishable code (CAKE*/FLOWER*/COMBO*) and date >1 day out, adds a freshness warning. |

```
POST /tools/kapruka_check_delivery
{ "params": { "city": "Galle", "delivery_date": "2026-07-20", "product_id": "cake00ka002034" } }
```

#### `kapruka_create_order`
Guest checkout → click-to-pay link. Prices locked 60 min. Rate-limited 30/hr per IP.
`params` is a nested object:

| Field | Type | Required | Notes |
|---|---|---|---|
| `cart` | array | **yes** | 1–30 items (see CartItem below). |
| `recipient` | object | **yes** | `{ name (1–80), phone (7–30, E.164 +9477… or local 077…) }`. |
| `delivery` | object | **yes** | see Delivery below. |
| `sender` | object | **yes** | `{ name (1–80), anonymous (bool, default false) }`. |
| `gift_message` | string | no | ≤300 chars. |
| `currency` | string | no | Default `"LKR"`. |

**CartItem:** `{ product_id (3–80, required), quantity (1–99, default 1), icing_text (≤120, cakes only — ignored otherwise) }`

**Delivery:** `{ address (3–250, required), city (2–100, required — must be a Kapruka delivery city), date (YYYY-MM-DD, required, today-or-future Asia/Colombo), location_type ("house" | "apartment" | "office" | "other", default "house"), instructions (≤250, optional) }`

```
POST /tools/kapruka_create_order
{ "params": {
    "cart": [ { "product_id": "cake00ka002034", "quantity": 1, "icing_text": "Happy Birthday!" } ],
    "recipient": { "name": "Nimal Perera", "phone": "+94771234567" },
    "delivery": { "address": "12 Lake Rd", "city": "Galle", "date": "2026-07-20", "location_type": "house" },
    "sender": { "name": "Sunil", "anonymous": false },
    "gift_message": "Enjoy!",
    "currency": "LKR"
} }
```

Returns `{ checkout_url, order_ref, summary{items_total,delivery_fee,addons_total,grand_total,currency}, expires_at }`.
Error string codes: `empty_cart`, `missing_field`, `past_delivery_date`, `product_not_found`, `product_out_of_stock`, `city_not_deliverable`, `date_not_deliverable`.

#### `kapruka_track_order`
Status of a **paid** order.

| Param | Type | Required | Default | Notes |
|---|---|---|---|---|
| `order_number` | string | **yes** | — | 4–40 chars, from the confirmation email / order-complete page (e.g. `"VIMP34456CB2"`). **NOT** the `order_ref` returned by `create_order`. |

```
POST /tools/kapruka_track_order
{ "params": { "order_number": "VIMP34456CB2" } }
```

---

## Component reference

Every component has a `type` discriminator. Render by switching on it. Unknown
types should be ignored gracefully (forward-compatible).

### `product_list`
Results of a product search.

| Field | Type | Notes |
|---|---|---|
| `type` | `"product_list"` | |
| `items` | `ProductCard[]` | see ProductCard below |
| `next_cursor` | string \| null | pass back as a search cursor for more results (capped at 3 pages server-side) |
| `applied_filters` | object \| null | the search filters the server actually applied: `{ q, limit, in_stock_only }`. Handy for showing "results for '…'" or reflecting active filters. |

### `product_detail`
Full detail for one product.

| Field | Type | Notes |
|---|---|---|
| `type` | `"product_detail"` | |
| `item` | `ProductCard` + extras | plus `images: string[]`, `description: string`, `variants: Variant[]` |

### `order_form`
A **UI trigger**, not data. Emit this when the user expresses order/checkout
intent ("create the order", "checkout", "place my order"). It tells the frontend
to open its checkout form, which is pre-filled from the browser-side **cart** and
the user's **saved details**. The agent does **not** need to know the cart, the
delivery details, or any field schema — the frontend owns all of that and submits
the order itself via the direct `POST /tools/kapruka_create_order` endpoint.

| Field | Type | Notes |
|---|---|---|
| `type` | `"order_form"` | |
| `item` | `ProductCard` \| omitted | optional; if present the frontend adds this product to the cart before opening the form |

```json
{ "type": "order_form" }
```

Keep the accompanying `reply` short, e.g. *"Let's finalize your order — please
confirm your details below."* Because the order is created directly (no `/chat`
round-trip), the agent is not automatically told the order was placed; the user
tracks it later with the `order_number` from the confirmation.

### `add_to_cart`
A **UI action**, not data. Emit this when the user asks to add product(s) to the
cart from chat ("add the second one", "add the 2nd and 3rd"). The frontend — which
owns the cart — adds every item and shows a confirmation card with a "View cart"
button (the header cart badge updates; the drawer does not auto-open).

| Field | Type | Notes |
|---|---|---|
| `type` | `"add_to_cart"` | |
| `items` | `ProductCard[]` | one or more products, in the **same shape as `product_list` items** |

```json
{ "type": "add_to_cart", "items": [ { "id": "GROCERY001778", "name": "…", "price": { "amount": 590, "currency": "LKR" }, "image_url": "…", "url": "…", "in_stock": true, "stock_level": "low", "summary": null, "compare_at_price": null, "actions": [] } ] }
```

Build `items` by **reusing the product data from the search the agent already
ran** (the `product_list` it showed) — do **not** call `kapruka_get_product` to
re-fetch, as that fails (HTTP 500) for `EF_PC_*` partner-central products.

### `clear_cart`
A **UI action**, not data. Emit this when the user asks to empty/clear/reset their
**whole** cart. The frontend — which owns the cart — empties it (`CartContext.clear()`)
and shows a short confirmation. The agent can add items and clear the whole cart, but
**not** remove individual items or change quantities (the user does that in the cart).

| Field | Type | Notes |
|---|---|---|
| `type` | `"clear_cart"` | |

```json
{ "type": "clear_cart" }
```

Keep the accompanying `reply` short, e.g. *"I've emptied your cart."*

### `category_list`
Top-level (or nested) categories to browse.

| Field | Type | Notes |
|---|---|---|
| `type` | `"category_list"` | |
| `items` | `{ name: string, url: string }[]` | render as clickable chips |

### `city_list`
Delivery cities matching a query.

| Field | Type | Notes |
|---|---|---|
| `type` | `"city_list"` | |
| `items` | `{ name: string, aliases: string[] }[]` | suggestions / dropdown |

### `delivery_info`
Delivery feasibility + fee for a city/date.

| Field | Type | Notes |
|---|---|---|
| `type` | `"delivery_info"` | |
| `city` | string | |
| `checked_date` | string | `YYYY-MM-DD` |
| `available` | boolean | |
| `rate` | number | flat LKR fee per order |
| `currency` | string | e.g. `"LKR"` |
| `reason` | string \| null | why unavailable |
| `next_available_date` | string \| null | when `available=false` |
| `perishable_warning` | string \| null | freshness warning for cakes/flowers |

### `checkout`
A created order awaiting payment.

| Field | Type | Notes |
|---|---|---|
| `type` | `"checkout"` | |
| `checkout_url` | string | open in browser to pay — render as the primary button |
| `order_ref` | string | pre-payment reference (NOT a tracking number) |
| `summary` | `OrderSummary` | totals |
| `expires_at` | string | ISO 8601 — link stops working after this |

`OrderSummary`: `{ items_total, delivery_fee, addons_total, grand_total, currency }`

### `order_status`
Tracking details for a paid order.

| Field | Type | Notes |
|---|---|---|
| `type` | `"order_status"` | |
| `order_number` | string | |
| `status` | string | `received` \| `confirmed` \| `shipped` \| `delivered` \| `cancelled` |
| `status_display` | string | human label |
| `order_date` | string | |
| `delivery_date` | string | |
| `progress` | `{ step: string, timestamp: string }[]` | timeline |
| `items` | `{ product_id, name, quantity, selling_price }[]` | |
| `recipient` | `{ name, phone, address, city }` | |
| `has_delivery_photo` | boolean | |
| `has_delivery_video` | boolean | |

### Shared shapes

**ProductCard**
```
id: string
name: string
summary: string | null
price: { amount: number, currency: string } | null
compare_at_price: { amount: number, currency: string } | null
image_url: string | null
url: string
in_stock: boolean
stock_level: "low" | "medium" | "high"
actions: { type: "order", label: string, product_id: string }[]
```

**Variant**
```
id: string
name: string
sku: string
price: { amount: number, currency: string }
in_stock: boolean
stock_level: string
attributes: Record<string, string>
```

---

## Errors

- Malformed body (missing `message`) → `422` (FastAPI validation).
- The agent handles most tool/domain failures conversationally — e.g. "no products
  found", "city not deliverable" come back as a normal `reply` with (usually) no
  component, **not** an HTTP error.
- Unexpected server errors → `500`.

Recommended client handling: treat non-`200` as a generic "something went wrong,
try again" chat bubble; rely on `reply` for domain-level messages.

---

## Currency
Amounts default to **LKR**. The MCP supports LKR, USD, GBP, AUD, CAD, EUR — the user
can ask in another currency ("show prices in USD") and the agent passes it through;
`price.currency` reflects what was returned.

---

## Example: multi-turn session

```
POST /chat  { "message": "birthday cakes under 5000" }
→ { thread_id: "T1", reply: "...", components: [product_list] }

POST /chat  { "message": "tell me more about the second one", "thread_id": "T1" }
→ { thread_id: "T1", reply: "...", components: [product_detail] }

POST /chat  { "message": "can you deliver it to Galle on 2026-07-20?", "thread_id": "T1" }
→ { thread_id: "T1", reply: "...", components: [delivery_info] }
```
