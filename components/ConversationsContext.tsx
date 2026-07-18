"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import type { ChatMessage, Conversation } from "@/lib/types";
import { makeId } from "@/lib/session";

const KEY = "kapruka_conversations";
const ACTIVE_KEY = "kapruka_active_conversation";

function newConversation(): Conversation {
  return {
    id: makeId(),
    title: "New chat",
    threadId: null,
    messages: [],
    updatedAt: Date.now(),
  };
}

function titleFrom(text: string): string {
  const t = text.trim().replace(/\s+/g, " ");
  return t.length > 40 ? `${t.slice(0, 40)}…` : t || "New chat";
}

interface State {
  conversations: Conversation[];
  activeId: string;
}

type Action =
  | { type: "hydrate"; state: State }
  | { type: "startNew" }
  | { type: "select"; id: string }
  | { type: "remove"; id: string }
  | { type: "appendMessage"; msg: ChatMessage }
  | { type: "setThreadId"; threadId: string };

function init(): State {
  const c = newConversation();
  return { conversations: [c], activeId: c.id };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate":
      return action.state;
    case "startNew": {
      const c = newConversation();
      return { conversations: [c, ...state.conversations], activeId: c.id };
    }
    case "select":
      return { ...state, activeId: action.id };
    case "remove": {
      const next = state.conversations.filter((c) => c.id !== action.id);
      if (next.length === 0) return init();
      const activeId =
        action.id === state.activeId ? next[0].id : state.activeId;
      return { conversations: next, activeId };
    }
    case "appendMessage": {
      const conversations = state.conversations.map((c) => {
        if (c.id !== state.activeId) return c;
        const isFirstUser =
          action.msg.role === "user" &&
          !c.messages.some((m) => m.role === "user");
        const stamped = {
          ...action.msg,
          createdAt: action.msg.createdAt ?? Date.now(),
        };
        return {
          ...c,
          messages: [...c.messages, stamped],
          title: isFirstUser ? titleFrom(action.msg.text) : c.title,
          updatedAt: Date.now(),
        };
      });
      return { ...state, conversations };
    }
    case "setThreadId": {
      const conversations = state.conversations.map((c) =>
        c.id === state.activeId ? { ...c, threadId: action.threadId } : c
      );
      return { ...state, conversations };
    }
    default:
      return state;
  }
}

export interface ConversationsApi {
  conversations: Conversation[];
  active: Conversation;
  startNew: () => void;
  select: (id: string) => void;
  remove: (id: string) => void;
  appendMessage: (msg: ChatMessage) => void;
  setActiveThreadId: (threadId: string) => void;
}

const ConversationsContext = createContext<ConversationsApi | null>(null);

export function ConversationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, undefined, init);
  const firstPersist = useRef(true);

  // Hydrate from localStorage on mount.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const conversations = JSON.parse(raw) as Conversation[];
        if (conversations.length) {
          const storedActive = window.localStorage.getItem(ACTIVE_KEY);
          const activeId =
            storedActive && conversations.some((c) => c.id === storedActive)
              ? storedActive
              : conversations[0].id;
          dispatch({ type: "hydrate", state: { conversations, activeId } });
        }
      }
    } catch {
      // ignore malformed/unavailable storage
    }
  }, []);

  // Persist (skip first run so initial state can't clobber stored data pre-hydration).
  useEffect(() => {
    if (firstPersist.current) {
      firstPersist.current = false;
      return;
    }
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state.conversations));
      window.localStorage.setItem(ACTIVE_KEY, state.activeId);
    } catch {
      // ignore
    }
  }, [state]);

  const active = useMemo(
    () =>
      state.conversations.find((c) => c.id === state.activeId) ??
      state.conversations[0],
    [state]
  );

  const api = useMemo<ConversationsApi>(
    () => ({
      conversations: state.conversations,
      active,
      startNew: () => dispatch({ type: "startNew" }),
      select: (id) => dispatch({ type: "select", id }),
      remove: (id) => dispatch({ type: "remove", id }),
      appendMessage: (msg) => dispatch({ type: "appendMessage", msg }),
      setActiveThreadId: (threadId) => dispatch({ type: "setThreadId", threadId }),
    }),
    [state.conversations, active]
  );

  return (
    <ConversationsContext.Provider value={api}>
      {children}
    </ConversationsContext.Provider>
  );
}

export function useConversations(): ConversationsApi {
  const ctx = useContext(ConversationsContext);
  if (!ctx)
    throw new Error("useConversations must be used within a ConversationsProvider");
  return ctx;
}
