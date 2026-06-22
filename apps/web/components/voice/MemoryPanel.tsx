"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, X } from "lucide-react";
import {
  addMemory,
  clearMemories,
  deleteMemory,
  listMemories,
  type Memory,
} from "@/lib/memoryClient";

export default function MemoryPanel({ agentName = "Riya" }: { agentName?: string }) {
  const [items, setItems] = useState<Memory[]>([]);
  const [val, setVal] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    listMemories().then((m) => {
      setItems(m);
      setLoaded(true);
    });
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = val.trim();
    if (!t || busy) return;
    setBusy(true);
    const m = await addMemory(t);
    setBusy(false);
    if (m) {
      setItems((x) => [m, ...x]);
      setVal("");
    }
  };

  const remove = async (id: number) => {
    setItems((x) => x.filter((i) => i.id !== id));
    await deleteMemory(id);
  };

  const clearAll = async () => {
    if (!window.confirm("Delete all remembered facts? This can't be undone."))
      return;
    setItems([]);
    await clearMemories();
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-ink-dim">
          Teach {agentName} facts to remember — preferences, people, your usual
          order. Stored locally, recalled only when relevant.
        </p>
        {items.length > 0 && (
          <button
            onClick={clearAll}
            className="shrink-0 font-mono text-xs uppercase tracking-widest text-ink-mute transition-colors hover:text-magenta"
          >
            Clear all
          </button>
        )}
      </div>

      <form onSubmit={add} className="flex gap-2">
        <label htmlFor="mem-input" className="sr-only">
          Add a memory
        </label>
        <input
          id="mem-input"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          maxLength={200}
          placeholder="e.g. My usual order is chicken biryani, extra raita"
          className="min-h-11 flex-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-5 text-sm text-ink outline-none transition-colors placeholder:text-ink-mute focus:border-violet/60"
        />
        <button
          type="submit"
          disabled={!val.trim() || busy}
          aria-label="Add memory"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-violet to-iris text-night transition-opacity disabled:opacity-40"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-5 flex flex-col gap-2">
        {loaded && items.length === 0 && (
          <p className="rounded-2xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-ink-mute">
            Nothing remembered yet. Add a fact above and {agentName} will use it
            in conversation.
          </p>
        )}
        <AnimatePresence initial={false}>
          {items.map((m) => (
            <motion.div
              key={m.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
            >
              <span className="text-sm text-ink-dim">{m.text}</span>
              <button
                onClick={() => remove(m.id)}
                aria-label="Delete memory"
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
