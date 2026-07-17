"use client";

import { Plus, MessageSquare, Trash2, BookUser, Sparkles } from "lucide-react";
import { useConversations } from "./ConversationsContext";

export default function Sidebar({
  open,
  onClose,
  onManageSaved,
}: {
  open: boolean;
  onClose: () => void;
  onManageSaved: () => void;
}) {
  const { conversations, active, startNew, select, remove } = useConversations();

  const sorted = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);

  const handleNew = () => {
    startNew();
    onClose();
  };
  const handleSelect = (id: string) => {
    select(id);
    onClose();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={`fixed z-40 flex h-full w-64 shrink-0 flex-col border-r border-zinc-200 bg-zinc-50 transition-transform dark:border-zinc-800 dark:bg-zinc-950 md:static md:z-auto md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-2 px-4 py-3">
          <Sparkles className="h-5 w-5 text-emerald-600" />
          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Kapruka
          </span>
        </div>

        {/* New chat */}
        <div className="px-3">
          <button
            type="button"
            onClick={handleNew}
            className="inline-flex w-full items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            <Plus className="h-4 w-4" />
            New chat
          </button>
        </div>

        {/* History */}
        <div className="mt-4 flex-1 overflow-y-auto px-3">
          <div className="px-1 pb-1 text-xs font-semibold uppercase tracking-wide text-zinc-400">
            Chats
          </div>
          <ul className="flex flex-col gap-0.5">
            {sorted.map((c) => (
              <li key={c.id} className="group relative">
                <button
                  type="button"
                  onClick={() => handleSelect(c.id)}
                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 pr-8 text-left text-sm transition-colors ${
                    c.id === active.id
                      ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                      : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/60"
                  }`}
                >
                  <MessageSquare className="h-4 w-4 shrink-0 opacity-70" />
                  <span className="truncate">{c.title}</span>
                </button>
                <button
                  type="button"
                  onClick={() => remove(c.id)}
                  aria-label="Delete chat"
                  className="absolute right-1.5 top-1/2 hidden -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-red-600 group-hover:block"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Saved details */}
        <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
          <button
            type="button"
            onClick={onManageSaved}
            className="inline-flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <BookUser className="h-4 w-4" />
            Saved details
          </button>
        </div>
      </aside>
    </>
  );
}
