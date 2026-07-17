"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, ArrowLeft } from "lucide-react";
import type { DeliveryLocationType, SavedDetail } from "@/lib/types";
import { useSavedDetails } from "./SavedDetailsContext";
import Modal from "./Modal";

const LOCATION_TYPES: DeliveryLocationType[] = [
  "house",
  "apartment",
  "office",
  "other",
];

const labelCls = "text-xs font-medium text-zinc-600 dark:text-zinc-300";
const inputCls =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100";

type Draft = Omit<SavedDetail, "id"> & { id?: string };

const emptyDraft: Draft = {
  label: "",
  recipient: { name: "", phone: "" },
  delivery: { address: "", city: "", location_type: "house", instructions: "" },
  sender: { name: "", anonymous: false },
};

export default function SavedDetailsModal({ onClose }: { onClose: () => void }) {
  const { entries, add, update, remove } = useSavedDetails();
  const [draft, setDraft] = useState<Draft | null>(null);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (draft.id) {
      update(draft as SavedDetail);
    } else {
      add(draft);
    }
    setDraft(null);
  };

  return (
    <Modal
      title={draft ? (draft.id ? "Edit details" : "New saved details") : "Saved details"}
      onClose={onClose}
    >
      {!draft ? (
        <div className="flex flex-col gap-3">
          {entries.length === 0 ? (
            <p className="py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No saved details yet. Add a recipient &amp; address to reuse it at
              checkout.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {entries.map((e) => (
                <li
                  key={e.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-700"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {e.label || e.recipient.name}
                    </div>
                    <div className="truncate text-xs text-zinc-500">
                      {e.recipient.name} · {e.recipient.phone}
                    </div>
                    <div className="truncate text-xs text-zinc-500">
                      {e.delivery.address}, {e.delivery.city}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => setDraft(e)}
                      aria-label="Edit"
                      className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(e.id)}
                      aria-label="Delete"
                      className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-red-600 dark:hover:bg-zinc-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => setDraft({ ...emptyDraft })}
            className="inline-flex items-center gap-2 self-start rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Add new
          </button>
        </div>
      ) : (
        <form onSubmit={save} className="flex flex-col gap-4">
          <button
            type="button"
            onClick={() => setDraft(null)}
            className="inline-flex items-center gap-1 self-start text-xs font-medium text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>

          <label className="flex flex-col gap-1">
            <span className={labelCls}>Label</span>
            <input
              type="text"
              required
              maxLength={40}
              value={draft.label}
              onChange={(e) => setDraft({ ...draft, label: e.target.value })}
              placeholder="e.g. Home, Amma, Office"
              className={inputCls}
            />
          </label>

          <fieldset className="grid grid-cols-2 gap-3">
            <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-400">
              Recipient
            </legend>
            <label className="flex flex-col gap-1">
              <span className={labelCls}>Name</span>
              <input
                type="text"
                required
                maxLength={80}
                value={draft.recipient.name}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    recipient: { ...draft.recipient, name: e.target.value },
                  })
                }
                className={inputCls}
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className={labelCls}>Phone</span>
              <input
                type="tel"
                required
                value={draft.recipient.phone}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    recipient: { ...draft.recipient, phone: e.target.value },
                  })
                }
                placeholder="+94771234567"
                className={inputCls}
              />
            </label>
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-400">
              Delivery
            </legend>
            <label className="flex flex-col gap-1">
              <span className={labelCls}>Address</span>
              <input
                type="text"
                required
                maxLength={250}
                value={draft.delivery.address}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    delivery: { ...draft.delivery, address: e.target.value },
                  })
                }
                className={inputCls}
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className={labelCls}>City</span>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={draft.delivery.city}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      delivery: { ...draft.delivery, city: e.target.value },
                    })
                  }
                  className={inputCls}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className={labelCls}>Location type</span>
                <select
                  value={draft.delivery.location_type}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      delivery: {
                        ...draft.delivery,
                        location_type: e.target.value as DeliveryLocationType,
                      },
                    })
                  }
                  className={inputCls}
                >
                  {LOCATION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t[0].toUpperCase() + t.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className={labelCls}>Instructions (optional)</span>
              <input
                type="text"
                maxLength={250}
                value={draft.delivery.instructions ?? ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    delivery: {
                      ...draft.delivery,
                      instructions: e.target.value,
                    },
                  })
                }
                className={inputCls}
              />
            </label>
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-400">
              Sender
            </legend>
            <label className="flex flex-col gap-1">
              <span className={labelCls}>Your name</span>
              <input
                type="text"
                required
                maxLength={80}
                value={draft.sender.name}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    sender: { ...draft.sender, name: e.target.value },
                  })
                }
                className={inputCls}
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={draft.sender.anonymous}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    sender: { ...draft.sender, anonymous: e.target.checked },
                  })
                }
                className="h-4 w-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
              />
              Send anonymously
            </label>
          </fieldset>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              Save
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
