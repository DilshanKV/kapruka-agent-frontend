"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
const isTtsSupported = () =>
  typeof window !== "undefined" && "speechSynthesis" in window;

/**
 * Text-to-speech via the browser's speechSynthesis. Feature-detected via
 * `supported`. `speak` cancels any in-progress utterance first.
 */
export function useSpeak(lang = "en-US") {
  const supported = useSyncExternalStore(noopSubscribe, isTtsSupported, () => false);
  const [speaking, setSpeaking] = useState(false);

  const cancel = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const trimmed = text.trim();
      if (!trimmed) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(trimmed);
      utterance.lang = lang;
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      setSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [lang]
  );

  // Stop any speech if the component unmounts.
  useEffect(() => cancel, [cancel]);

  return { supported, speaking, speak, cancel };
}
