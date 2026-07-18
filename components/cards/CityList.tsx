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
          className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-left text-sm text-zinc-300 transition-colors hover:border-cyan-400/50 hover:bg-cyan-400/10"
        >
          <MapPin className="h-4 w-4 shrink-0 text-cyan-400" />
          <span className="font-medium">{city.name}</span>
          {city.aliases.length > 0 && (
            <span className="text-xs text-zinc-500">
              ({city.aliases.join(", ")})
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
