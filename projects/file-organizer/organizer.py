#!/usr/bin/env python3
"""Plan, apply and undo a conservative one-level file organization."""
import argparse
import json
import os
from pathlib import Path
import stat
import sys

MANIFEST = ".folder-sort-manifest.json"
CATEGORIES = {
    "images": {".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"},
    "documents": {".pdf", ".txt", ".docx", ".odt", ".md"},
    "spreadsheets": {".csv", ".xlsx", ".ods"},
    "archives": {".zip", ".tar", ".gz", ".7z"},
    "audio": {".mp3", ".wav", ".flac", ".ogg"},
    "videos": {".mp4", ".mov", ".mkv", ".webm"},
}
ALLOWED = set(CATEGORIES) | {"other"}

def category(path):
    return next((key for key, suffixes in CATEGORIES.items()
                 if path.suffix.lower() in suffixes), "other")

def identity(path):
    s = path.lstat()
    if not stat.S_ISREG(s.st_mode):
        raise ValueError(f"Not a regular file: {path.name}")
    return [s.st_dev, s.st_ino, s.st_size, s.st_mtime_ns]

def safe_directory(path):
    if path.is_symlink() or (path.exists() and not path.is_dir()):
        raise ValueError(f"Unsafe destination directory: {path.name}")

def present(path):
    return path.exists() or path.is_symlink()

def safe_root(path):
    root = Path(path).absolute()
    if any(p.is_symlink() for p in (root, *root.parents)) or not root.is_dir():
        raise ValueError("Root must be a real directory with no symlink components")
    return root

def plan(root):
    destinations = set()
    result = []
    for source in sorted(root.iterdir(), key=lambda p: p.name.casefold()):
        if source.name.startswith(".") or source.is_symlink() or not source.is_file():
            continue
        folder = root / category(source)
        safe_directory(folder)
        candidate = folder / source.name
        index = 2
        while present(candidate) or str(candidate).casefold() in destinations:
            candidate = folder / f"{source.stem} ({index}){source.suffix}"
            index += 1
        destinations.add(str(candidate).casefold())
        result.append({"source": source.name, "destination": str(candidate.relative_to(root)),
                       "identity": identity(source)})
    return result

def paths(root, entry):
    source = Path(entry["source"])
    destination = Path(entry["destination"])
    if (len(source.parts) != 1 or source.name in {".", ".."} or
        source.name.startswith(".") or len(destination.parts) != 2 or
        destination.parts[0] not in ALLOWED or
        destination.name in {".", ".."} or destination.name.startswith(".")):
        raise ValueError("Unsafe manifest path")
    return root / source, root / destination

def move_exclusive(source, destination, expected):
    """Exclusive hard-link then unlink; never overwrite existing destination."""
    if identity(source) != expected:
        raise ValueError(f"File changed: {source.name}")
    if present(destination):
        raise ValueError(f"Destination already exists: {destination}")
    os.link(source, destination, follow_symlinks=False)
    # Recheck before deleting original. A partial move leaves both copies.
    if identity(source) != expected or identity(destination) != expected:
        raise ValueError("File changed during move; original retained")
    source.unlink()

def apply(root, entries):
    manifest = root / MANIFEST
    if not entries:
        return 0
    # Exclusive create: no overwrite of journal or symlink.
    with manifest.open("x", encoding="utf-8") as f:
        json.dump({"version": 1, "entries": entries}, f, indent=2)
        f.flush()
        os.fsync(f.fileno())
    count = 0
    for entry in entries:
        source, dest = paths(root, entry)
        safe_directory(dest.parent)
        dest.parent.mkdir(exist_ok=True)
        safe_directory(dest.parent)
        move_exclusive(source, dest, entry["identity"])
        count += 1
    return count

def undo(root):
    manifest = root / MANIFEST
    if manifest.is_symlink() or not manifest.is_file():
        raise ValueError("No regular manifest found")
    data = json.loads(manifest.read_text(encoding="utf-8"))
    if data.get("version") != 1:
        raise ValueError("Unsupported manifest version")
    entries = data["entries"]
    # Validate complete undo plan before first mutation.
    to_restore = []
    seen = set()
    for entry in entries:
        source, dest = paths(root, entry)
        if source in seen:
            raise ValueError("Duplicate source in manifest")
        seen.add(source)
        safe_directory(dest.parent)
        if present(source):
            if identity(source) == entry["identity"] and not present(dest):
                continue
            raise ValueError(f"Original name occupied: {source.name}")
        if identity(dest) != entry["identity"]:
            raise ValueError(f"Destination changed: {dest.name}")
        to_restore.append((dest, source, entry["identity"]))
    for source, dest, expected in reversed(to_restore):
        move_exclusive(source, dest, expected)
    manifest.unlink()
    return len(to_restore)

def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, epilog="Portfolio: @infoarshad | AI-assisted development")
    parser.add_argument("directory", type=Path)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--apply", action="store_true", help="Execute plan, record undo manifest")
    modes.add_argument("--undo", action="store_true", help="Restore original paths")
    args = parser.parse_args(argv)
    try:
        root = safe_root(args.directory)
        if args.undo:
            print(f"Restored {undo(root)} file(s)")
        else:
            entries = plan(root)
            for entry in entries:
                print(f'{entry["source"]!r} -> {entry["destination"]!r}')
            if args.apply:
                print(f"Moved {apply(root, entries)} file(s)")
            else:
                print(f"Dry run: {len(entries)} file(s); no changes made.")
    except (ValueError, OSError, KeyError, TypeError) as exc:
        print(f"Stopped: {exc}", file=sys.stderr)
        return 1
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
