import { Bot, User, CheckCheck } from "lucide-react";
import type { ChatMessage } from "@/lib/types";
import Markdown from "./Markdown";
import ComponentRenderer from "./ComponentRenderer";

function formatTime(ts?: number): string {
  if (!ts) return "";
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Avatar({ role }: { role: "user" | "assistant" }) {
  if (role === "user") {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-violet-500 to-fuchsia-600 text-white shadow-[0_0_16px_-2px_rgba(168,85,247,0.7)] ring-1 ring-violet-400/60">
        <User className="h-4 w-4" />
      </div>
    );
  }
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-cyan-400 to-teal-500 text-[#05070e] shadow-[0_0_16px_-2px_rgba(34,211,238,0.7)] ring-1 ring-cyan-300/60">
      <Bot className="h-4 w-4" />
    </div>
  );
}

export default function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const time = formatTime(message.createdAt);

  if (isUser) {
    return (
      <div className="flex justify-end gap-2.5">
        <div className="flex max-w-[80%] flex-col items-end gap-1">
          <div className="rounded-2xl rounded-br-sm bg-emerald-500/10 px-4 py-2 text-sm text-emerald-50 glow-emerald">
            {message.text}
          </div>
          {time && (
            <span className="flex items-center gap-1 pr-1 text-[11px] text-zinc-500">
              {time}
              <CheckCheck className="h-3.5 w-3.5 text-cyan-400" />
            </span>
          )}
        </div>
        <Avatar role="user" />
      </div>
    );
  }

  return (
    <div className="flex gap-2.5">
      <Avatar role="assistant" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {message.text && (
          <>
            <div
              className={`w-fit max-w-[90%] rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm ${
                message.error
                  ? "border border-red-500/40 bg-red-500/10 text-red-300"
                  : "hud-panel text-zinc-100 glow-cyan"
              }`}
            >
              <Markdown>{message.text}</Markdown>
            </div>
            {time && (
              <span className="pl-1 text-[11px] text-zinc-500">{time}</span>
            )}
          </>
        )}

        {message.components && message.components.length > 0 && (
          <div className="mt-2 flex flex-col gap-3">
            {message.components.map((component, i) => (
              <ComponentRenderer key={i} component={component} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
