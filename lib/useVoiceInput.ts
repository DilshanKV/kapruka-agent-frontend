"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

// Static browser-capability read that is safe across SSR/hydration.
const noopSubscribe = () => () => {};

// The Web Speech API's SpeechRecognition isn't in the TS DOM lib, so declare the
// minimal surface we use (avoids `any`).
interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * Web Speech API speech-to-text. `onTranscript` fires with the running transcript
 * (interim + final). Feature-detected via `supported` — hide the mic if false.
 */
export function useVoiceInput({
  lang = "en-US",
  onTranscript,
}: {
  lang?: string;
  onTranscript: (text: string, isFinal: boolean) => void;
}) {
  const supported = useSyncExternalStore(
    noopSubscribe,
    () => getCtor() !== null,
    () => false
  );
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor || recognitionRef.current) return;

    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = true;

    rec.onresult = (e) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) {
        text += e.results[i][0].transcript;
      }
      const isFinal = e.results[e.results.length - 1]?.isFinal ?? false;
      onTranscriptRef.current(text, isFinal);
    };
    const end = () => {
      recognitionRef.current = null;
      setListening(false);
    };
    rec.onend = end;
    rec.onerror = end;

    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  }, [lang]);

  // Clean up if the component unmounts mid-listen.
  useEffect(() => () => recognitionRef.current?.stop(), []);

  return { supported, listening, start, stop };
}
