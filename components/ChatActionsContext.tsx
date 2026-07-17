"use client";

import { createContext, useContext } from "react";

export interface ChatActions {
  /** Send a message through the LLM agent (POST /chat). */
  sendMessage: (text: string) => void;
  /** Open the product-detail modal for a product id (fetches via direct tool). */
  openProductDetail: (productId: string) => void;
  /** Open the checkout form for the current cart (agent-triggered order intent). */
  openCheckout: () => void;
}

const ChatActionsContext = createContext<ChatActions | null>(null);

export const ChatActionsProvider = ChatActionsContext.Provider;

export function useChatActions(): ChatActions {
  const ctx = useContext(ChatActionsContext);
  if (!ctx) {
    throw new Error("useChatActions must be used within a ChatActionsProvider");
  }
  return ctx;
}
