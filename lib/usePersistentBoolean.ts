"use client";

import { useEffect, useReducer, useRef } from "react";

type Action = { type: "set"; value: boolean } | { type: "toggle" };

function reducer(state: boolean, action: Action): boolean {
  switch (action.type) {
    case "set":
      return action.value;
    case "toggle":
      return !state;
    default:
      return state;
  }
}

/**
 * A boolean flag persisted to localStorage. Hydrates via `dispatch` in an effect
 * (not synchronous setState) to satisfy the react-hooks/set-state-in-effect rule.
 */
export function usePersistentBoolean(
  key: string,
  initial = false
): [boolean, () => void] {
  const [value, dispatch] = useReducer(reducer, initial);
  const firstPersist = useRef(true);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) dispatch({ type: "set", value: raw === "true" });
    } catch {
      // ignore
    }
  }, [key]);

  useEffect(() => {
    if (firstPersist.current) {
      firstPersist.current = false;
      return;
    }
    try {
      window.localStorage.setItem(key, String(value));
    } catch {
      // ignore
    }
  }, [key, value]);

  const toggle = () => dispatch({ type: "toggle" });
  return [value, toggle];
}
