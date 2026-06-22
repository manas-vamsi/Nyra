"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronLeft,
  File as FileIcon,
  Folder,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteFile,
  listFiles,
  readFile,
  writeFile,
  type FileEntry,
} from "@/lib/filesClient";

function fmtSize(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export default function FilesPanel() {
  const [path, setPath] = useState("");
  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [newName, setNewName] = useState("");
  // editor state
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const refresh = (p = path) =>
    listFiles(p).then((r) => {
      setEntries(r.entries);
      setPath(r.path);
      setLoaded(true);
    });

  useEffect(() => {
    listFiles("").then((r) => {
      setEntries(r.entries);
      setPath(r.path);
      setLoaded(true);
    });
  }, []);

  const open = async (entry: FileEntry) => {
    if (entry.type === "dir") {
      refresh(entry.path);
      return;
    }
    const r = await readFile(entry.path);
    setOpenPath(entry.path);
    setContent(r?.content ?? "");
    setDirty(false);
  };

  const up = () => {
    const parent = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
    refresh(parent);
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    const full = path ? `${path}/${name}` : name;
    if (await writeFile(full, "")) {
      setNewName("");
      refresh();
    }
  };

  const save = async () => {
    if (!openPath) return;
    setSaving(true);
    const ok = await writeFile(openPath, content);
    setSaving(false);
    if (ok) {
      setDirty(false);
      refresh();
    }
  };

  const remove = async (entry: FileEntry) => {
    const what = entry.type === "dir" ? "folder (and its contents)" : "file";
    if (!window.confirm(`Delete ${what} “${entry.name}”?`)) return;
    setEntries((x) => x.filter((i) => i.path !== entry.path));
    if (openPath === entry.path) setOpenPath(null);
    await deleteFile(entry.path);
  };

  // ---- editor view ----
  if (openPath !== null) {
    return (
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-2 text-sm text-ink">
            <FileIcon className="h-4 w-4 shrink-0 text-cyan" />
            <span className="truncate font-mono text-xs text-ink-dim">{openPath}</span>
          </span>
          <div className="flex shrink-0 gap-2">
            <button
              onClick={save}
              disabled={!dirty || saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-tr from-violet to-iris px-3 py-1.5 text-xs font-medium text-night transition-opacity disabled:opacity-40"
            >
              <Save className="h-3.5 w-3.5" /> {saving ? "Saving…" : "Save"}
            </button>
            <button
              onClick={() => setOpenPath(null)}
              aria-label="Close editor"
              className="flex h-7 w-7 items-center justify-center rounded-full text-ink-mute transition-colors hover:bg-white/10 hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <textarea
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            setDirty(true);
          }}
          spellCheck={false}
          className="h-[46vh] w-full resize-none rounded-2xl border border-white/10 bg-night/60 p-4 font-mono text-sm text-ink outline-none transition-colors focus:border-violet/50"
        />
      </div>
    );
  }

  // ---- browser view ----
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 font-mono text-xs text-ink-dim">
          {path && (
            <button
              onClick={up}
              aria-label="Up one folder"
              className="flex h-6 w-6 items-center justify-center rounded-full text-ink-mute transition-colors hover:bg-white/10 hover:text-ink"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          <span className="truncate">workspace/{path}</span>
        </span>
      </div>

      <form onSubmit={create} className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          aria-label="New file name"
          placeholder="new-file.txt"
          className="min-h-11 flex-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-5 text-sm text-ink outline-none transition-colors placeholder:text-ink-mute focus:border-violet/60"
        />
        <button
          type="submit"
          disabled={!newName.trim()}
          aria-label="Create file"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-violet to-iris text-night transition-opacity disabled:opacity-40"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-5 flex flex-col gap-2">
        {loaded && entries.length === 0 && (
          <p className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-ink-mute">
            <Folder className="h-5 w-5 text-ink-mute" />
            Empty folder. Create a file above, or ask the agent to write one.
          </p>
        )}
        <AnimatePresence initial={false}>
          {entries.map((en) => (
            <motion.div
              key={en.path}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
            >
              <button
                onClick={() => open(en)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-cyan">
                  {en.type === "dir" ? (
                    <Folder className="h-4 w-4" />
                  ) : (
                    <FileIcon className="h-4 w-4" />
                  )}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm text-ink">{en.name}</span>
                  <span className="text-xs text-ink-mute">
                    {en.type === "dir" ? "folder" : fmtSize(en.size)}
                  </span>
                </span>
              </button>
              <button
                onClick={() => remove(en)}
                aria-label={`Delete ${en.name}`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-mute transition-colors hover:bg-magenta/15 hover:text-magenta"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
