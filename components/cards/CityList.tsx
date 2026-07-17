"use client";

import { MapPin } from "lucide-react";
import { useChatActions } from "../ChatActionsContext";

export default function CityList({
  items,
}: {
  items: { name: string; aliases: string[] }[];
}) {
  const { sendMessage } = useChatActions();

  if (items.length === 0) return null;

  return (
    <div className="flex flex-col gap-1.5">
      {items.map((city) => (
        <button
          key={city.name}
          type="button"
          onClick={() => sendMessage(`Deliver to ${city.name}`)}
          className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-left text-sm text-zinc-700 transition-colors hover:border-emerald-500 hover:bg-emerald-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-emerald-900/30"
        >
          <MapPin className="h-4 w-4 shrink-0 text-emerald-600" />
          <span className="font-medium">{city.name}</span>
          {city.aliases.length > 0 && (
            <span className="text-xs text-zinc-400">
              ({city.aliases.join(", ")})
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
