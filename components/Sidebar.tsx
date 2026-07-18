"use client";

import { Plus, MessageSquare, Trash2, Box, BookUser } from "lucide-react";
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
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={`fixed z-40 flex h-full w-64 shrink-0 flex-col border-r border-cyan-500/15 bg-[#070a12]/85 backdrop-blur-md transition-transform md:static md:z-auto md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-2 px-4 py-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-300 glow-cyan">
            <Box className="h-4 w-4" />
          </span>
          <span className="text-glow-cyan text-base font-semibold tracking-wide">
            Kapruka Assistant
          </span>
        </div>

        {/* New chat */}
        <div className="px-3">
          <button
            type="button"
            onClick={handleNew}
            className="inline-flex w-full items-center gap-2 rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-600 px-3 py-2.5 text-sm font-medium text-white shadow-[0_0_20px_-4px_rgba(168,85,247,0.8)] ring-1 ring-violet-400/50 transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            New chat
          </button>
        </div>

        {/* History */}
        <div className="mt-5 flex-1 overflow-y-auto px-3">
          <div className="px-1 pb-1.5 text-xs font-semibold uppercase tracking-widest text-zinc-500">
            Chats
          </div>
          <ul className="flex flex-col gap-1">
            {sorted.map((c) => (
              <li key={c.id} className="group relative">
                <button
                  type="button"
                  onClick={() => handleSelect(c.id)}
                  className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 pr-8 text-left text-sm transition-colors ${
                    c.id === active.id
                      ? "glow-cyan bg-cyan-400/5 text-cyan-100"
                      : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                  }`}
                >
                  <MessageSquare className="h-4 w-4 shrink-0 opacity-70" />
                  <span className="truncate">{c.title}</span>
                </button>
                <button
                  type="button"
                  onClick={() => remove(c.id)}
                  aria-label="Delete chat"
                  className="absolute right-1.5 top-1/2 hidden -translate-y-1/2 rounded p-1 text-zinc-500 hover:text-red-400 group-hover:block"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Saved details — support-style card */}
        <div className="p-3">
          <button
            type="button"
            onClick={onManageSaved}
            className="hud-panel flex w-full items-center gap-3 rounded-2xl border border-white/10 p-3 text-left transition-colors hover:border-cyan-400/40"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-cyan-400 to-teal-500 text-[#05070e] shadow-[0_0_14px_-2px_rgba(34,211,238,0.7)]">
              <BookUser className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-zinc-100">
                Saved details
              </span>
              <span className="block text-xs text-zinc-500">
                Manage your delivery info
              </span>
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
