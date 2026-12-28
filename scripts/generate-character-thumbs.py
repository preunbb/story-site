#!/usr/bin/env python3
"""Generate WebP thumbnails and web-sized previews for cast / brand portraits.

Reads profile picture paths from data/characters.js, writes:
  assets/characters/foo.png  -> assets/characters/thumbs/foo.webp (160px, graph nodes)
                             -> assets/characters/web/foo.webp    (720px, cast grid + flyout)
  assets/brands/bar.png      -> assets/brands/thumbs/bar.webp
                             -> assets/brands/web/bar.webp

Full-resolution originals stay untouched for lightbox / zoom.
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CHARACTERS_JS = ROOT / "data" / "characters.js"
THUMB_PX = 160
WEBP_QUALITY = 78
WEB_PX = 720
WEB_QUALITY = 80

PATH_RE = re.compile(
    r'["\']((?:assets/characters|assets/brands)/[^"\']+\.(?:png|jpe?g|webp|gif))["\']',
    re.I,
)


def collect_portrait_paths() -> list[Path]:
    text = CHARACTERS_JS.read_text(encoding="utf-8")
    seen: set[str] = set()
    out: list[Path] = []
    for m in PATH_RE.finditer(text):
        rel = m.group(1).replace("\\", "/")
        if rel in seen:
            continue
        seen.add(rel)
        out.append(ROOT / rel)
    return out


def derived_path_for(src: Path, subdir: str) -> Path:
    # assets/characters/foo.png -> assets/characters/<subdir>/foo.webp
    return src.parent / subdir / f"{src.stem}.webp"


def make_webp(src: Path, dest: Path, size: int, quality: int) -> tuple[str, int, int]:
    dest.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        im = im.convert("RGBA") if im.mode in ("P", "RGBA", "LA") else im.convert("RGB")
        im.thumbnail((size, size), Image.Resampling.LANCZOS)
        save_kwargs = {"quality": quality, "method": 6}
        im.save(dest, "WEBP", **save_kwargs)
        return dest.name, im.width, im.height


def build_variant(
    paths: list[Path], subdir: str, size: int, quality: int, force: bool
) -> tuple[int, int, int, int, int]:
    made = 0
    skipped = 0
    missing = 0
    total_in = 0
    total_out = 0

    for src in paths:
        if not src.is_file():
            print(f"MISSING {src.relative_to(ROOT)}")
            missing += 1
            continue
        dest = derived_path_for(src, subdir)
        src_mtime = src.stat().st_mtime
        if not force and dest.is_file() and dest.stat().st_mtime >= src_mtime:
            skipped += 1
            total_in += src.stat().st_size
            total_out += dest.stat().st_size
            continue
        _, w, h = make_webp(src, dest, size, quality)
        in_b = src.stat().st_size
        out_b = dest.stat().st_size
        total_in += in_b
        total_out += out_b
        made += 1
        print(
            f"OK {src.relative_to(ROOT)} -> {dest.relative_to(ROOT)} "
            f"({w}x{h}, {in_b // 1024}KB -> {out_b // 1024}KB)"
        )
    return made, skipped, missing, total_in, total_out


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--size", type=int, default=THUMB_PX)
    ap.add_argument("--quality", type=int, default=WEBP_QUALITY)
    ap.add_argument("--web-size", type=int, default=WEB_PX)
    ap.add_argument("--web-quality", type=int, default=WEB_QUALITY)
    ap.add_argument("--force", action="store_true", help="Rebuild even if output is newer")
    args = ap.parse_args()

    paths = collect_portrait_paths()
    if not paths:
        print("No portrait paths found in data/characters.js", file=sys.stderr)
        return 1

    variants = [
        ("thumbs", args.size, args.quality),
        ("web", args.web_size, args.web_quality),
    ]
    total_missing = 0
    for subdir, size, quality in variants:
        made, skipped, missing, total_in, total_out = build_variant(
            paths, subdir, size, quality, args.force
        )
        total_missing += missing
        print(
            f"\n[{subdir} {size}px] Done: {made} written, {skipped} up-to-date, {missing} missing. "
            f"Bytes {total_in / 1024 / 1024:.1f}MB -> {total_out / 1024 / 1024:.2f}MB"
        )
    return 0 if total_missing == 0 else 2


if __name__ == "__main__":
    sys.exit(main())
