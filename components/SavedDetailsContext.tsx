"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import type { SavedDetail } from "@/lib/types";
import { makeId } from "@/lib/session";

const KEY = "kapruka_saved_details";

type Action =
  | { type: "hydrate"; entries: SavedDetail[] }
  | { type: "add"; entry: SavedDetail }
  | { type: "update"; entry: SavedDetail }
  | { type: "remove"; id: string };

function reducer(entries: SavedDetail[], action: Action): SavedDetail[] {
  switch (action.type) {
    case "hydrate":
      return action.entries;
    case "add":
      return [...entries, action.entry];
    case "update":
      return entries.map((e) => (e.id === action.entry.id ? action.entry : e));
    case "remove":
      return entries.filter((e) => e.id !== action.id);
    default:
      return entries;
  }
}

export interface SavedDetailsApi {
  entries: SavedDetail[];
  add: (entry: Omit<SavedDetail, "id">) => void;
  update: (entry: SavedDetail) => void;
  remove: (id: string) => void;
}

const SavedDetailsContext = createContext<SavedDetailsApi | null>(null);

export function SavedDetailsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [entries, dispatch] = useReducer(reducer, []);
  const firstPersist = useRef(true);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) dispatch({ type: "hydrate", entries: JSON.parse(raw) as SavedDetail[] });
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (firstPersist.current) {
      firstPersist.current = false;
      return;
    }
    try {
      window.localStorage.setItem(KEY, JSON.stringify(entries));
    } catch {
      // ignore
    }
  }, [entries]);

  const add = useCallback(
    (entry: Omit<SavedDetail, "id">) =>
      dispatch({ type: "add", entry: { ...entry, id: makeId() } }),
    []
  );
  const update = useCallback(
    (entry: SavedDetail) => dispatch({ type: "update", entry }),
    []
  );
  const remove = useCallback((id: string) => dispatch({ type: "remove", id }), []);

  const api = useMemo<SavedDetailsApi>(
    () => ({ entries, add, update, remove }),
    [entries, add, update, remove]
  );

  return (
    <SavedDetailsContext.Provider value={api}>
      {children}
    </SavedDetailsContext.Provider>
  );
}

export function useSavedDetails(): SavedDetailsApi {
  const ctx = useContext(SavedDetailsContext);
  if (!ctx)
    throw new Error("useSavedDetails must be used within a SavedDetailsProvider");
  return ctx;
}
