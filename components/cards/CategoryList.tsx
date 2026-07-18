"use client";

import { useChatActions } from "../ChatActionsContext";

export default function CategoryList({
  items,
}: {
  items: { name: string; url: string }[];
}) {
  const { sendMessage } = useChatActions();

  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((cat) => (
        <button
          key={cat.url}
          type="button"
          onClick={() => sendMessage(`Show me ${cat.name}`)}
          className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-cyan-400/50 hover:bg-cyan-400/10 hover:text-cyan-300"
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
}
