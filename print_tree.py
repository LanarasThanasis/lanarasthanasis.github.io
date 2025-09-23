#!/usr/bin/env python3
"""
print_tree.py — Print a clean tree of a folder and save it to a file.
Excludes itself (print_tree.py) and the output file (FOLDER_STRUCTURE.txt).
"""

import argparse
import os
import sys

DEFAULT_IGNORES = [
    ".git", ".venv", "venv", "__pycache__", "node_modules",
    ".DS_Store", "Thumbs.db", ".idea", ".vscode",
    "dist", "build", ".pytest_cache", ".mypy_cache",
    "print_tree.py", "FOLDER_STRUCTURE.txt", "audit_site.py" # <- auto excluded
]

def should_ignore(name, user_ignores, use_defaults):
    checks = []
    if use_defaults:
        checks.extend(DEFAULT_IGNORES)
    checks.extend(user_ignores)
    name_lower = name.lower()
    return any(pat.lower() == name_lower or pat.lower() in name_lower for pat in checks)

def walk(dir_path, prefix="", depth=0, max_depth=None, show_hidden=False,
         user_ignores=None, use_defaults=True, out_lines=None):
    if out_lines is None:
        out_lines = []
    user_ignores = user_ignores or []

    try:
        entries = list(os.scandir(dir_path))
    except PermissionError:
        out_lines.append(f"{prefix}└── [permission denied]")
        return out_lines
    except FileNotFoundError:
        out_lines.append(f"{prefix}└── [not found]")
        return out_lines

    # Filter entries
    filtered = []
    for e in entries:
        name = e.name
        if not show_hidden and name.startswith('.'):
            continue
        if should_ignore(name, user_ignores, use_defaults):
            continue
        filtered.append(e)

    # Sort: directories first, then files
    filtered.sort(key=lambda e: (not e.is_dir(follow_symlinks=False), e.name.lower()))

    last_index = len(filtered) - 1
    for idx, entry in enumerate(filtered):
        connector = "└── " if idx == last_index else "├── "
        line = f"{prefix}{connector}{entry.name}"

        try:
            if entry.is_file(follow_symlinks=False):
                size = entry.stat(follow_symlinks=False).st_size
                line += f" ({size} bytes)"
        except Exception:
            pass

        out_lines.append(line)

        if entry.is_dir(follow_symlinks=False):
            if max_depth is None or depth + 1 < max_depth:
                extension = "    " if idx == last_index else "│   "
                walk(
                    os.path.join(dir_path, entry.name),
                    prefix + extension,
                    depth + 1,
                    max_depth,
                    show_hidden,
                    user_ignores,
                    use_defaults,
                    out_lines,
                )
    return out_lines

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("root", nargs="?", default=".", help="Root folder (default: current directory)")
    parser.add_argument("--max-depth", type=int, default=None)
    parser.add_argument("--output", default="FOLDER_STRUCTURE.txt")
    parser.add_argument("--show-hidden", action="store_true")
    parser.add_argument("--no-default-ignores", action="store_true")
    parser.add_argument("--ignore", action="append", default=[])
    args = parser.parse_args()

    root = os.path.abspath(args.root)
    title = os.path.basename(root) or root

    lines = [f"{title}/"]
    lines = walk(
        root,
        prefix="",
        depth=0,
        max_depth=args.max_depth,
        show_hidden=args.show_hidden,
        user_ignores=args.ignore,
        use_defaults=not args.no_default_ignores,
        out_lines=lines
    )

    output = "\n".join(lines)
    print(output)

    try:
        with open(args.output, "w", encoding="utf-8") as f:
            f.write(output + "\n")
        print(f"\nSaved to {args.output}")
    except Exception as e:
        print(f"\n[!] Could not write output file: {e}", file=sys.stderr)

if __name__ == "__main__":
    main()

