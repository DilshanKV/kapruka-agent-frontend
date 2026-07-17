import type { ChatMessage } from "@/lib/types";
import Markdown from "./Markdown";
import ComponentRenderer from "./ComponentRenderer";

export default function MessageBubble({
  message,
}: {
  message: ChatMessage;
}) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-emerald-600 px-4 py-2 text-sm text-white">
          {message.text}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {message.text && (
        <div
          className={`max-w-[90%] rounded-2xl rounded-bl-sm px-4 py-2.5 ${
            message.error
              ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
              : "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100"
          }`}
        >
          <Markdown>{message.text}</Markdown>
        </div>
      )}

      {message.components?.map((component, i) => (
        <ComponentRenderer key={i} component={component} />
      ))}
    </div>
  );
}
