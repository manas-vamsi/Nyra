"""Sandboxed file operations for the /demo Files panel.

All paths are resolved inside the workspace folder (the same sandbox the
filesystem MCP server is locked to). Any path that escapes it raises ValueError.
Text-only, with a size cap — this is a convenience UI, not a general file server.
"""

import os
import shutil

_WORKSPACE = os.path.join(
    os.path.dirname(os.path.dirname(__file__)), "workspace"
)
_MAX_READ = 200_000  # ~200 KB text cap


def _root() -> str:
    os.makedirs(_WORKSPACE, exist_ok=True)
    return os.path.realpath(_WORKSPACE)


def _resolve(rel: str) -> str:
    rel = (rel or "").strip().replace("\\", "/").lstrip("/")
    root = _root()
    full = os.path.realpath(os.path.join(root, rel))
    if full != root and not full.startswith(root + os.sep):
        raise ValueError("path escapes workspace")
    return full


def list_dir(rel: str = "") -> dict:
    """List one directory. Returns {path, entries:[{name,path,type,size}]}."""
    full = _resolve(rel)
    if not os.path.isdir(full):
        raise ValueError("not a directory")
    root = _root()
    entries = []
    for name in sorted(os.listdir(full), key=lambda n: (not os.path.isdir(os.path.join(full, n)), n.lower())):
        p = os.path.join(full, name)
        is_dir = os.path.isdir(p)
        entries.append(
            {
                "name": name,
                "path": os.path.relpath(p, root).replace("\\", "/"),
                "type": "dir" if is_dir else "file",
                "size": 0 if is_dir else os.path.getsize(p),
            }
        )
    return {"path": rel.strip("/"), "entries": entries}


def read_file(rel: str) -> dict:
    full = _resolve(rel)
    if not os.path.isfile(full):
        raise ValueError("not a file")
    size = os.path.getsize(full)
    with open(full, "r", encoding="utf-8", errors="replace") as f:
        content = f.read(_MAX_READ)
    return {"path": rel.strip("/"), "content": content, "truncated": size > _MAX_READ}


def write_file(rel: str, content: str) -> dict:
    full = _resolve(rel)
    if full == _root():
        raise ValueError("invalid path")
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(content or "")
    return {"path": rel.strip("/"), "size": os.path.getsize(full)}


def delete_path(rel: str) -> bool:
    full = _resolve(rel)
    if full == _root():
        raise ValueError("cannot delete the workspace root")
    if os.path.isdir(full):
        shutil.rmtree(full)
        return True
    if os.path.isfile(full):
        os.remove(full)
        return True
    return False
