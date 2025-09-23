#!/usr/bin/env python3
"""
audit_site.py — Quick sanity check for a static site (GitHub Pages friendly)

Checks:
  - index.html exists and is readable
  - <html> has data-theme="..."
  - <link rel="stylesheet" href="..."> files exist (relative paths)
  - <script src="..."> files exist
  - <link rel="icon" ...> file exists
  - Warns about leading "/" (absolute) paths that break on project pages
  - Prints sizes and a summary report

Usage:
  python3 audit_site.py
  python3 audit_site.py /path/to/site/root
"""

from __future__ import annotations
import os, sys, re, html
from pathlib import Path

HREF_RE = re.compile(r'<link\s+[^>]*rel=["\']stylesheet["\'][^>]*href=["\']([^"\']+)["\']', re.I)
ICON_RE = re.compile(r'<link\s+[^>]*rel=["\']icon["\'][^>]*href=["\']([^"\']+)["\']', re.I)
SCRIPT_RE = re.compile(r'<script\s+[^>]*src=["\']([^"\']+)["\']', re.I)
HTML_TAG_RE = re.compile(r'<html\b[^>]*>', re.I)
DATA_THEME_RE = re.compile(r'data-theme=["\']([^"\']+)["\']', re.I)

ABSOLUTE_WARNING = "Leading '/' found: absolute paths often break on GitHub Pages project sites. Prefer './assets/...'."

def read_text(p: Path) -> str:
    try:
        return p.read_text(encoding="utf-8")
    except Exception as e:
        return ""

def clean(p: str) -> str:
    return html.unescape(p).strip()

def check_file(root: Path, ref: str) -> tuple[bool, str, int]:
    """Return (exists, normalized_path, size_bytes or -1) for a ref relative to root."""
    if ref.startswith(("http://", "https://", "data:")):
        return True, ref, -1  # external; assume ok
    if ref.startswith("/"):
        # Warn but still try to resolve as absolute from filesystem root (likely fails)
        candidate = root / ref[1:]
    else:
        candidate = (root / ref).resolve()
    try:
        stat = candidate.stat()
        return candidate.exists(), str(candidate.relative_to(root)), stat.st_size
    except Exception:
        return False, str(candidate), -1

def main():
    root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(".").resolve()
    print(f"📁 Root: {root}")

    index = root / "index.html"
    if not index.exists():
        print("❌ index.html not found at project root.")
        sys.exit(1)

    html_text = read_text(index)
    print(f"✔️  Found index.html ({index.stat().st_size} bytes)")

    # Check <html data-theme="...">
    html_tag = HTML_TAG_RE.search(html_text)
    if not html_tag:
        print("⚠️  <html> tag not found? (Unusual)")
    else:
        tag = html_tag.group(0)
        m = DATA_THEME_RE.search(tag)
        if not m:
            print("⚠️  <html> is missing data-theme=\"...\" (themes may not apply until JS runs).")
        else:
            print(f"✔️  data-theme present: {m.group(1)}")

    # Collect refs
    styles = [clean(x) for x in HREF_RE.findall(html_text)]
    scripts = [clean(x) for x in SCRIPT_RE.findall(html_text)]
    icons = [clean(x) for x in ICON_RE.findall(html_text)]

    # Report potential absolute paths
    def warn_abs(refs, label):
        abs_refs = [r for r in refs if r.startswith("/")]
        if abs_refs:
            print(f"⚠️  {label}: {ABSOLUTE_WARNING}")
            for r in abs_refs:
                print(f"    - {r}")

    warn_abs(styles, "Stylesheets")
    warn_abs(scripts, "Scripts")
    warn_abs(icons, "Favicons")

    # Check existence of each file
    def report(refs, label):
        print(f"\n🔎 {label}:")
        if not refs:
            print("  (none found)")
            return
        for ref in refs:
            ok, path, size = check_file(root, ref)
            size_s = f"{size} bytes" if size >= 0 else "external"
            status = "✔️" if ok else "❌"
            print(f"  {status} {ref}  ->  {path}  ({size_s})")

    report(styles, "Stylesheets in <head>")
    report(scripts, "Scripts in <head/body>")
    report(icons, "Favicons")

    # Quick expected files based on your setup
    expected = [
        "assets/css/base.css",
        "assets/css/theme-professional.css",
        "assets/css/theme-fallout.css",
        "assets/css/theme-8bit.css",
        "assets/css/theme-hacker.css",
        "assets/css/theme-mathematics.css",
        "assets/js/theme-toggle.js",
        "assets/js/site.js",
    ]
    print("\n📋 Expected core files:")
    for rel in expected:
        p = root / rel
        print(f"  {'✔️' if p.exists() else '❌'} {rel}")

    # Final hint
    print("\n✅ If any items are ❌, fix the path in index.html to a relative form like './assets/...'\n"
          "   Then hard-refresh the browser (Ctrl/Cmd+Shift+R).")

if __name__ == "__main__":
    main()

