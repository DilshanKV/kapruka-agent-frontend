// Persist the conversation thread_id in localStorage so the chat resumes
// across page reloads (as long as the backend still holds the thread).

const KEY = "kapruka_thread_id";

export function getThreadId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setThreadId(threadId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, threadId);
  } catch {
    // ignore storage errors (private mode, quota, etc.)
  }
}

export function clearThreadId(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

/** Best-effort unique id for message keys, without external deps. */
export function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
}
