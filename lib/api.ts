import type { ChatResponse } from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/**
 * Send a user message to the backend and get the assistant's reply + components.
 * Pass the stored thread_id (or null on the first message).
 */
export async function sendChat(
  message: string,
  threadId: string | null
): Promise<ChatResponse> {
  const res = await fetch(`${BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, thread_id: threadId }),
  });
  if (!res.ok) {
    throw new Error(`Chat failed: ${res.status}`);
  }
  return res.json() as Promise<ChatResponse>;
}
