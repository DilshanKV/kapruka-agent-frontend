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
          className="rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-300"
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
}
