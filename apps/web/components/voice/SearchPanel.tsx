"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, ExternalLink, Loader2 } from "lucide-react";
import { webSearch, type SearchHit } from "@/lib/searchClient";

export default function SearchPanel() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q || busy) return;
    setBusy(true);
    setError(null);
    const { results: r, error: err } = await webSearch(q);
    setResults(r);
    setError(err && r.length === 0 ? err : null);
    setSearched(true);
    setBusy(false);
  };

  return (
    <div>
      <p className="mb-3 max-w-2xl text-sm text-ink-dim">
        Private web search via DuckDuckGo — no tracking, no API key.
      </p>

      <form onSubmit={run} className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search the web"
          placeholder="Search the web…"
          className="min-h-11 flex-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-5 text-sm text-ink outline-none transition-colors placeholder:text-ink-mute focus:border-violet/60"
        />
        <button
          type="submit"
          disabled={!query.trim() || busy}
          aria-label="Search"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-violet to-iris text-night transition-opacity disabled:opacity-40"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
        </button>
      </form>

      <div className="mt-5 flex flex-col gap-2">
        {error && (
          <p className="rounded-2xl border border-amber/30 bg-amber/[0.08] px-4 py-3 text-sm text-amber">
            {error}
          </p>
        )}
        {searched && !busy && !error && results.length === 0 && (
          <p className="rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-ink-mute">
            No results.
          </p>
        )}
        <AnimatePresence initial={false}>
          {results.map((r, i) => (
            <motion.a
              key={`${r.url}-${i}`}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: i * 0.03 }}
              className="group flex flex-col gap-1 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 transition-colors hover:border-violet/40 hover:bg-white/[0.05]"
            >
              <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
                <span className="line-clamp-1">{r.title}</span>
                <ExternalLink className="h-3 w-3 shrink-0 text-ink-mute transition-colors group-hover:text-cyan" />
              </span>
              <span className="line-clamp-1 text-xs text-cyan/80">{r.url}</span>
              {r.snippet && (
                <span className="line-clamp-2 text-xs text-ink-dim">{r.snippet}</span>
              )}
            </motion.a>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
