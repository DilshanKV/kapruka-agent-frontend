"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Send, Sparkles, ShoppingCart, Menu, Mic, Volume2, VolumeX } from "lucide-react";
import type { ChatMessage, Component } from "@/lib/types";
import { sendChat } from "@/lib/api";
import { makeId } from "@/lib/session";
import { useVoiceInput } from "@/lib/useVoiceInput";
import { useSpeak } from "@/lib/useSpeak";
import { usePersistentBoolean } from "@/lib/usePersistentBoolean";
import { stripMarkdown } from "@/lib/stripMarkdown";
import { ChatActionsProvider } from "./ChatActionsContext";
import { CartProvider, useCart } from "./CartContext";
import { ConversationsProvider, useConversations } from "./ConversationsContext";
import { SavedDetailsProvider } from "./SavedDetailsContext";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import ProductDetailModal from "./ProductDetailModal";
import OrderFormModal from "./OrderFormModal";
import CartDrawer from "./CartDrawer";
import Sidebar from "./Sidebar";
import SavedDetailsModal from "./SavedDetailsModal";

const SUGGESTIONS = [
  "Find me a birthday cake under 5000 LKR",
  "Show me flower bouquets",
  "Can you deliver to Galle?",
];

function ChatWindowInner() {
  const { count, openCart, closeCart, add, clear } = useCart();
  const { active, appendMessage, setActiveThreadId } = useConversations();

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [detailProductId, setDetailProductId] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Voice: speech-to-text input + text-to-speech output.
  const {
    supported: micSupported,
    listening,
    start: startListening,
    stop: stopListening,
  } = useVoiceInput({ onTranscript: (t) => setInput(t) });
  const { supported: ttsSupported, speak, cancel: cancelSpeech } = useSpeak();
  const [ttsOn, toggleTts] = usePersistentBoolean("kapruka_tts");
  const ttsOnRef = useRef(ttsOn);
  useEffect(() => {
    ttsOnRef.current = ttsOn;
  }, [ttsOn]);

  const messages = active.messages;

  // Stop voice input/output when switching conversations.
  useEffect(() => {
    cancelSpeech();
    stopListening();
  }, [active.id, cancelSpeech, stopListening]);

  // Auto-scroll to the newest message.
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  // Apply cart side effects carried by an assistant turn's components. Runs once,
  // when the response arrives — NOT from rendered history (so reloading a past
  // conversation never re-adds items or wipes the cart).
  const processComponents = useCallback(
    (components: Component[]) => {
      for (const c of components) {
        if (c.type === "add_to_cart") {
          c.items?.forEach((item) => add(item));
        } else if (c.type === "clear_cart") {
          clear();
        } else if (c.type === "order_form") {
          if (c.item) add(c.item);
          setCheckoutOpen(true);
        }
      }
    },
    [add, clear]
  );

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      cancelSpeech();
      stopListening();
      appendMessage({ id: makeId(), role: "user", text: trimmed });
      setInput("");
      setLoading(true);

      try {
        const res = await sendChat(trimmed, active.threadId);
        setActiveThreadId(res.thread_id);
        appendMessage({
          id: makeId(),
          role: "assistant",
          text: res.reply,
          components: res.components,
        });
        processComponents(res.components);
        if (ttsOnRef.current && res.reply) speak(stripMarkdown(res.reply));
      } catch {
        appendMessage({
          id: makeId(),
          role: "assistant",
          text: "Something went wrong. Please try again.",
          error: true,
        });
      } finally {
        setLoading(false);
      }
    },
    [
      loading,
      active.threadId,
      appendMessage,
      setActiveThreadId,
      processComponents,
      cancelSpeech,
      stopListening,
      speak,
    ]
  );

  /** Append an assistant message carrying components (e.g. a created checkout). */
  const appendAssistantMessage = useCallback(
    (components: Component[], text = "") => {
      appendMessage({ id: makeId(), role: "assistant", text, components });
    },
    [appendMessage]
  );

  const openProductDetail = useCallback(
    (productId: string) => setDetailProductId(productId),
    []
  );
  const openCheckout = useCallback(() => setCheckoutOpen(true), []);

  const actions = useMemo(
    () => ({ sendMessage, openProductDetail, openCheckout }),
    [sendMessage, openProductDetail, openCheckout]
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <ChatActionsProvider value={actions}>
      <div className="flex h-full w-full">
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onManageSaved={() => {
            setSavedOpen(true);
            setSidebarOpen(false);
          }}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Header */}
          <header className="border-b border-zinc-200 dark:border-zinc-800">
            <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 md:hidden"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <Sparkles className="h-5 w-5 text-emerald-600" />
                <h1 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Kapruka Assistant
                </h1>
              </div>
              <div className="flex items-center gap-2">
                {ttsSupported && (
                  <button
                    type="button"
                    onClick={() => {
                      if (ttsOn) cancelSpeech();
                      toggleTts();
                    }}
                    aria-label={ttsOn ? "Turn off voice replies" : "Turn on voice replies"}
                    aria-pressed={ttsOn}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                      ttsOn
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                        : "border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {ttsOn ? (
                      <Volume2 className="h-4 w-4" />
                    ) : (
                      <VolumeX className="h-4 w-4" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={openCart}
                  aria-label="Open cart"
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-300 text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {count > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-semibold text-white">
                      {count}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto">
            <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 pt-6 pb-20">
              {messages.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Sparkles className="h-10 w-10 text-emerald-500" />
                    <p className="text-lg font-medium text-zinc-700 dark:text-zinc-200">
                      How can I help you shop today?
                    </p>
                    <p className="text-sm text-zinc-400">
                      Ask about cakes, flowers, gifts, or delivery.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => sendMessage(s)}
                        className="rounded-full border border-zinc-300 px-3 py-1.5 text-xs text-zinc-600 transition-colors hover:border-emerald-500 hover:text-emerald-700 dark:border-zinc-600 dark:text-zinc-300 dark:hover:text-emerald-400"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {messages.map((m: ChatMessage) => (
                    <MessageBubble key={m.id} message={m} />
                  ))}
                  {loading && <TypingIndicator />}
                </div>
              )}
            </div>
          </div>

          {/* Input */}
          <div className="border-t border-zinc-200 dark:border-zinc-800">
            <form
              onSubmit={onSubmit}
              className="mx-auto flex w-full max-w-3xl items-center gap-2 px-4 py-3"
            >
              {micSupported && (
                <button
                  type="button"
                  onClick={() => (listening ? stopListening() : startListening())}
                  disabled={loading}
                  aria-label={listening ? "Stop listening" : "Speak"}
                  aria-pressed={listening}
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    listening
                      ? "animate-pulse border-red-500 bg-red-50 text-red-600 dark:border-red-700 dark:bg-red-950/40 dark:text-red-400"
                      : "border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  }`}
                >
                  <Mic className="h-4 w-4" />
                </button>
              )}
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={listening ? "Listening…" : "Type a message…"}
                className="flex-1 rounded-full border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-emerald-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-zinc-300 dark:disabled:bg-zinc-700"
                aria-label="Send"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Cart drawer + modals */}
      <CartDrawer
        onCheckout={() => {
          closeCart();
          setCheckoutOpen(true);
        }}
      />
      {detailProductId && (
        <ProductDetailModal
          key={detailProductId}
          productId={detailProductId}
          onClose={() => setDetailProductId(null)}
        />
      )}
      {checkoutOpen && (
        <OrderFormModal
          onClose={() => setCheckoutOpen(false)}
          onOrderCreated={(checkout) => {
            const text =
              "Here are your order details. Please click the **Pay now** button to proceed with the payment.";
            appendAssistantMessage([checkout], text);
            if (ttsOnRef.current) speak(stripMarkdown(text));
          }}
        />
      )}
      {savedOpen && <SavedDetailsModal onClose={() => setSavedOpen(false)} />}
    </ChatActionsProvider>
  );
}

export default function ChatWindow() {
  return (
    <ConversationsProvider>
      <SavedDetailsProvider>
        <CartProvider>
          <ChatWindowInner />
        </CartProvider>
      </SavedDetailsProvider>
    </ConversationsProvider>
  );
}
