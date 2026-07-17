# Kapruka Chatbot — Next.js Frontend Design

Design spec for a generative-UI chat frontend over the backend documented in
[API.md](./API.md). The chat is not plain text — the assistant returns typed
**components** (product cards, category chips, checkout button, order timeline)
that render as rich, interactive widgets.

> This is a design/reference document, not code. Use it as the blueprint (or feed it
> to a code generator) when you build the app.

---

## 1. Goals

- A chat interface where each assistant turn can include **text + interactive UI**.
- Render product cards with **images, price, stock**, and a **"Place order"** button.
- Render category chips, delivery badges, a **Pay now** checkout button, and order
  tracking timelines.
- Buttons drive the conversation by sending follow-up messages (no bespoke endpoints).
- Preserve conversation memory across page reloads via a stored `thread_id`.

## 2. Tech stack (recommended)

| Concern | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | modern default, easy env config |
| Styling | Tailwind CSS | fast, consistent cards/chips/badges |
| Markdown | `react-markdown` + `remark-gfm` | render `reply` (links, bold, lists) |
| State | React `useState`/`useReducer` (or Zustand if it grows) | small, local chat state |
| HTTP | native `fetch` | one endpoint; no client lib needed |
| Icons | `lucide-react` | stock/status/cart icons |

Keep it a **client-rendered chat page**; no SSR needed for the conversation itself.

## 3. High-level architecture

```
app/
  page.tsx                 → Chat page (renders ChatWindow)
  layout.tsx               → root layout, Tailwind, fonts
components/
  ChatWindow.tsx           → message list + input; owns conversation state
  MessageBubble.tsx        → one message (user or assistant)
  Markdown.tsx             → wraps react-markdown for `reply`
  ComponentRenderer.tsx    → switch on component.type → the right widget
  cards/
    ProductList.tsx
    ProductCard.tsx
    ProductDetail.tsx
    CategoryList.tsx
    CityList.tsx
    DeliveryInfo.tsx
    Checkout.tsx
    OrderStatus.tsx
lib/
  api.ts                   → sendChat(message, threadId) -> ChatResponse
  types.ts                 → TypeScript types mirroring API.md
  session.ts               → get/set thread_id in localStorage
```

## 4. Data flow

```
User types / clicks a button
        │
        ▼
ChatWindow.sendMessage(text)
        │  (append user bubble, set loading)
        ▼
lib/api.sendChat(text, threadId)  ──POST /chat──►  FastAPI
        │                                           (agent + MCP)
        ◄────────── { thread_id, reply, components } ┘
        │  (persist thread_id, append assistant bubble)
        ▼
MessageBubble renders:
   Markdown(reply)  +  components.map(ComponentRenderer)
```

Key rule: **the frontend never talks to Kapruka or MCP directly** — only to
`POST /chat`. All product data arrives inside `components`.

## 5. TypeScript types (`lib/types.ts`)

Mirror the contract in API.md.

```ts
export interface Money { amount: number; currency: string; }

export interface OrderAction { type: "order"; label: string; product_id: string; }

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
  id: string; name: string; sku: string;
  price: Money; in_stock: boolean; stock_level: string;
  attributes: Record<string, string>;
}

export type Component =
  | { type: "product_list"; items: ProductCard[]; next_cursor: string | null;
      applied_filters: { q: string; limit: number; in_stock_only: boolean } | null }
  | { type: "product_detail"; item: ProductCard & { images: string[]; description: string; variants: Variant[] } }
  | { type: "order_form"; item?: ProductCard }        // UI action: open checkout form
  | { type: "add_to_cart"; items: ProductCard[] }     // UI action: add item(s) to cart
  | { type: "clear_cart" }                            // UI action: empty the whole cart
  | { type: "category_list"; items: { name: string; url: string }[] }
  | { type: "city_list"; items: { name: string; aliases: string[] }[] }
  | { type: "delivery_info"; city: string; checked_date: string; available: boolean;
      rate: number; currency: string; reason: string | null;
      next_available_date: string | null; perishable_warning: string | null }
  | { type: "checkout"; checkout_url: string; order_ref: string; expires_at: string;
      summary: { items_total: number; delivery_fee: number; addons_total: number; grand_total: number; currency: string } }
  | { type: "order_status"; order_number: string; status: string; status_display: string;
      order_date: string; delivery_date: string;
      progress: { step: string; timestamp: string }[];
      items: { product_id: string; name: string; quantity: number; selling_price: number }[];
      recipient: { name: string; phone: string; address: string; city: string };
      has_delivery_photo: boolean; has_delivery_video: boolean };

export interface ChatResponse {
  thread_id: string;
  reply: string;
  components: Component[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  text: string;                 // user text, or assistant `reply`
  components?: Component[];      // assistant only
  id: string;
}
```

## 6. API client (`lib/api.ts`)

```ts
const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function sendChat(message: string, threadId: string | null): Promise<ChatResponse> {
  const res = await fetch(`${BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, thread_id: threadId }),
  });
  if (!res.ok) throw new Error(`Chat failed: ${res.status}`);
  return res.json();
}

// Direct tool call — bypasses the LLM agent. Use for deterministic actions
// (browse a category, paginate, submit an order form, refresh order status).
// Returns the tool's RAW structured JSON (not the typed `components` shape).
export async function callTool<T = unknown>(tool: string, params: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${BASE}/tools/${tool}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ params }),
  });
  if (!res.ok) throw new Error(`Tool ${tool} failed: ${res.status}`);
  return res.json();
}
```

Store `NEXT_PUBLIC_API_URL` in `.env.local`.

### Two ways to reach the tools
- **`sendChat`** (`POST /chat`) — conversational, LLM-driven. The agent decides which
  tools to call; you get `reply` + typed `components`. Use for free-form user input.
- **`callTool`** (`POST /tools/{name}`) — direct, deterministic. No LLM, so no latency,
  cost, or quota. Use for button/form actions with known inputs. See the tool params in
  [API.md](./API.md#direct-tool-endpoints-no-agent). Note the raw response is *not* the
  `components` shape — map it yourself (fields mostly overlap).

## 7. Session handling (`lib/session.ts`)
- On first response, save `thread_id` to `localStorage`.
- On page load, read it back and send it with the first message, so the conversation
  resumes (as long as the backend still has that thread in memory — see persistence
  note in API.md).
- Provide a "New chat" button that clears the stored `thread_id` and message list.

## 8. Component rendering (`ComponentRenderer.tsx`)

A single switch keeps rendering declarative:

```tsx
switch (component.type) {
  case "product_list":   return <ProductList {...component} />;
  case "product_detail": return <ProductDetail {...component} />;
  case "order_form":     return <OrderFormPrompt {...component} />; // opens checkout
  case "add_to_cart":    return <AddToCartPrompt {...component} />; // adds item(s)
  case "clear_cart":     return <ClearCartPrompt {...component} />; // empties the cart
  case "category_list":  return <CategoryList {...component} />;
  case "city_list":      return <CityList {...component} />;
  case "delivery_info":  return <DeliveryInfo {...component} />;
  case "checkout":       return <Checkout {...component} />;
  case "order_status":   return <OrderStatus {...component} />;
  default:               return null; // forward-compatible
}
```

> **As-built note:** the cards no longer receive `onAction`/`onPick` props. They
> consume a **`ChatActions` context** (`sendMessage`, `openProductDetail`,
> `openCheckout`) and a **`Cart` context** directly. See §14 for the current
> architecture.

### How buttons/chips work (`onAction` / `onPick`)
You have two options per UI element:

**Option A — send a chat message** (keeps the agent in control, conversational):

| UI element | Sends message like |
|---|---|
| Product "Place order" | `I want to order {product_id}` |
| Category chip | `Show me {category name}` |
| City suggestion | `Deliver to {city name}` |
| "Load more" (uses `next_cursor`) | `Show me more results` |

```tsx
// in ChatWindow
const onAction = (a: OrderAction) => sendMessage(`I want to order ${a.product_id}`);
const onPick   = (text: string)   => sendMessage(text);
```

**Option B — call the tool directly** (`callTool`, no LLM). Better for deterministic
actions since it's faster, free, and doesn't consume model quota:

| UI element | Direct call |
|---|---|
| Category chip | `callTool("kapruka_search_products", { category, limit: 12 })` |
| "Load more" | `callTool("kapruka_search_products", { q, cursor: next_cursor })` |
| City suggestion → check | `callTool("kapruka_check_delivery", { city, delivery_date })` |
| Refresh order status | `callTool("kapruka_track_order", { order_number })` |

Rule of thumb: **conversational intent → Option A; exact, mechanical action → Option B.**
Placing an order is usually best left to `/chat` so the agent can confirm the cart first.

The `checkout` component's **Pay now** is always a real link
(`<a href={checkout_url} target="_blank">`), never a chat message or tool call.

## 9. Widget specs

- **ProductCard** — image (fallback placeholder if `image_url` null), name (link to
  `url`), price (`amount` + `currency`; show `compare_at_price` struck-through if set),
  stock badge (green in-stock / grey out), **Place order** button (disabled if
  `!in_stock`).
- **ProductList** — responsive grid of ProductCards; "Load more" if `next_cursor`.
- **ProductDetail** — image gallery, description, variant selector, price, Place order.
- **CategoryList** — chips; click → `onPick("Show me {name}")`.
- **CityList** — compact suggestion list; click → `onPick("Deliver to {name}")`.
- **DeliveryInfo** — badge: ✅ available (show `rate` + currency) / ❌ with `reason`
  and `next_available_date`; show `perishable_warning` if present.
- **Checkout** — highlighted panel: totals from `summary`, **Pay now** button →
  `checkout_url`, note the `expires_at` countdown, show `order_ref`.
- **OrderStatus** — status pill (`status_display`), vertical timeline from `progress`,
  item list, recipient, badges for photo/video availability.

## 10. Layout / wireframe

```
┌───────────────────────────────────────────────┐
│  Kapruka Assistant            [ New chat ]      │  header
├───────────────────────────────────────────────┤
│                                                 │
│  user:  find me a birthday cake under 5000      │
│                                                 │
│  bot:   Here are some options:                  │  ← Markdown(reply)
│         ┌────────┐ ┌────────┐ ┌────────┐         │
│         │ [img]  │ │ [img]  │ │ [img]  │         │  ← ProductList grid
│         │ Cake A │ │ Cake B │ │ Cake C │         │
│         │ 4,160  │ │ 4,050  │ │ 2,990  │         │
│         │[Order] │ │[Order] │ │[Order] │         │
│         └────────┘ └────────┘ └────────┘         │
│                                                 │
├───────────────────────────────────────────────┤
│  [ type a message…                    ] [Send] │  input
└───────────────────────────────────────────────┘
```

## 11. States to handle
- **Loading** — after send, show a typing indicator; multi-tool turns can take a few
  seconds (see API.md latency note).
- **Empty components** — many turns are text-only; that's normal.
- **Error** — network/500: show a retry bubble; keep the input enabled.
- **Disabled actions** — "Place order" disabled when `in_stock` is false.
- **Image fallback** — placeholder when `image_url` is null.

## 12. Streaming (future — Phase 3)
When the backend adds an SSE streaming endpoint, upgrade the client to append text
tokens as they arrive and attach `components` on completion. The component model here
does not change — only how `reply` is delivered. Design components to render fine
whether text arrives all-at-once or streamed.

## 13. Production checklist
- Set `NEXT_PUBLIC_API_URL` to the deployed backend.
- Backend: restrict CORS `allow_origins` to your frontend domain.
- Add auth if the API is public.
- Consider persistent memory on the backend so reloaded conversations still remember.
- Add `next/image` remote patterns for `static2.kapruka.com` (and any other product
  image hosts) if you use `<Image>` instead of `<img>`.

## 14. As-built architecture (current implementation)

The app has grown past the base blueprint above. This section documents what is
actually implemented.

### Direct tool endpoints (`lib/tools.ts`)
Deterministic UI actions bypass the LLM via `POST /tools/*` (see API.md):
- `searchProducts` → **Load more** pagination (uses `product_list.applied_filters`
  + `next_cursor`, appends & de-dupes by id).
- `getProductDetail` → the **product detail modal**.
- `createOrder` → **checkout** (multi-item cart).
Raw tool JSON is mapped to the typed component shapes by `mapRawProduct`,
`mapRawDetail`, `mapRawCheckout`; `isHandledMessage` distinguishes the
`{ message }` (empty/handled) 200 response from real HTTP errors.

### State via React context (no prop drilling)
- **`ChatActionsContext`** — `sendMessage`, `openProductDetail`, `openCheckout`.
- **`CartContext`** — cart lines (`localStorage`), `add/remove/setQuantity/setIcingText/clear`, drawer open state, `count`/`subtotal`.
- **`ConversationsContext`** — multi-thread **chat history** (`localStorage`): list, active conversation, `startNew/select/remove`, per-thread `messages` + `threadId`.
- **`SavedDetailsContext`** — the **address book** (`localStorage`): reusable recipient + delivery + sender entries (`add/update/remove`).
All four persist to `localStorage` and use `useReducer` with a skip-first-persist
guard so hydration can't clobber stored data.

### Interaction model (updated)
- **Product card click →** `openProductDetail(id)` → `ProductDetailModal` fetches
  fresh detail and renders `ProductDetail` inside a `Modal`.
- **Add to cart** — cards call `useCart().add(product)` (the base "Place order"
  button is gone; ordering is **cart-only**).
- **Cart** — header cart icon (+ count badge) opens a right **slide-in drawer**
  (`CartDrawer`): qty steppers, remove, per-cake icing text, estimated subtotal,
  **Checkout**.
- **Checkout** (`OrderFormModal`) — reads the whole cart, offers a **"Use saved
  details"** picker (from `SavedDetailsContext`), collects recipient/delivery/
  sender, and submits directly via `createOrder`. On success it appends the
  `checkout` component to the chat and clears the cart.
- **Agent-triggered checkout** — when the user says "create the order"/"checkout",
  the agent returns an **`order_form`** component (see API.md). `OrderFormPrompt`
  auto-opens the checkout form (adding `item` to the cart first if present). The
  agent never needs the cart or details — the frontend owns them.
- **Agent add-to-cart** — when the user says "add the second one", the agent
  returns an **`add_to_cart`** component with `items: ProductCard[]` (reused from
  the search it already ran, **not** a fresh `get_product`). `AddToCartPrompt`
  adds each to the cart and shows a confirmation card + "View cart" button.
- **Agent clear-cart** — when the user says "empty/clear my cart", the agent
  returns a **`clear_cart`** component. `ClearCartPrompt` calls `CartContext.clear()`
  and shows a short confirmation. (Removing individual items / changing quantities is
  still cart-UI-only — the agent declines those.)
- Category/city chips still use `sendMessage` (conversational).

### Sidebar (`Sidebar.tsx`) — Claude-style
Left sidebar: **New chat**, a scrollable **chat history** list (select / delete),
and a **Saved details** button opening `SavedDetailsModal` (manual add/edit/
delete of address-book entries). Static on desktop, slide-in drawer on mobile
(hamburger in the header).

### Scrollbars
Thin, arrow-less, overlay-style scrollbars are applied globally in `globals.css`
(webkit `::-webkit-scrollbar-*`; Firefox `scrollbar-width` gated behind
`@supports not selector(::-webkit-scrollbar)` to avoid Chrome 121+ disabling the
webkit rules).
