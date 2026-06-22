"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, X, CalendarDays } from "lucide-react";
import {
  addEvent,
  deleteEvent,
  listEvents,
  type CalEvent,
} from "@/lib/calendarClient";

export default function CalendarPanel({ agentName = "Riya" }: { agentName?: string }) {
  const [items, setItems] = useState<CalEvent[]>([]);
  const [title, setTitle] = useState("");
  const [when, setWhen] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const refresh = () =>
    listEvents().then((e) => {
      setItems(e);
      setLoaded(true);
    });

  useEffect(() => {
    refresh();
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !when || busy) return;
    setBusy(true);
    const ok = await addEvent(title.trim(), when);
    setBusy(false);
    if (ok) {
      setTitle("");
      setWhen("");
      refresh();
    }
  };

  const remove = async (id: number, label: string) => {
    if (!window.confirm(`Delete “${label}”?`)) return;
    setItems((x) => x.filter((i) => i.id !== id));
    await deleteEvent(id);
  };

  return (
    <div>
      <p className="mb-3 max-w-2xl text-sm text-ink-dim">
        {agentName}&apos;s local calendar — stored on your machine, no cloud.
      </p>

      <form onSubmit={add} className="flex flex-col gap-2 sm:flex-row">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          aria-label="Event title"
          placeholder="Event title — e.g. Dentist"
          className="min-h-11 flex-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-5 text-sm text-ink outline-none transition-colors placeholder:text-ink-mute focus:border-violet/60"
        />
        <div className="flex gap-2">
          <input
            type="datetime-local"
            value={when}
            onChange={(e) => setWhen(e.target.value)}
            aria-label="Event date and time"
            className="min-h-11 flex-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-4 text-sm text-ink outline-none transition-colors [color-scheme:dark] focus:border-violet/60"
          />
          <button
            type="submit"
            disabled={!title.trim() || !when || busy}
            aria-label="Add event"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-violet to-iris text-night transition-opacity disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </form>

      <div className="mt-5 flex flex-col gap-2">
        {loaded && items.length === 0 && (
          <p className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-ink-mute">
            <CalendarDays className="h-5 w-5 text-ink-mute" />
            Nothing scheduled. Add an event above, or just ask {agentName}.
          </p>
        )}
        <AnimatePresence initial={false}>
          {items.map((ev) => (
            <motion.div
              key={ev.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan/30 bg-cyan/10 text-cyan">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <span className="flex flex-col">
                  <span className="text-sm text-ink">{ev.title}</span>
                  <span className="text-xs text-ink-mute">
                    {ev.display.replace(/^#\d+:\s*.*?\(/, "").replace(/\)$/, "")}
                  </span>
                </span>
              </span>
              <button
                onClick={() => remove(ev.id, ev.title)}
                aria-label="Delete event"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-mute transition-colors hover:bg-white/10 hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
