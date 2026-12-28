"""Generate a story cover JPEG with the title and "Preun BB" set into the artwork.

Looks up the cover and title for the given story id from data/stories.js,
copies the existing cover artwork without scaling or cropping, extends the
canvas (filling the new edges by stretching/blurring the existing edge
pixels) until it satisfies KDP's minimum cover dimensions (≥1000 px tall,
≥625 px wide), and downscales if any side would exceed 10,000 px. Then
sets the title and byline into the lower part of the image over a soft
dark fade, so the cover stays full-bleed. Output is always a JPEG.

Examples:
    .venv-crop/bin/python3 scripts/make_cover.py 5
    .venv-crop/bin/python3 scripts/make_cover.py 5 --title "Battle Royale"
    .venv-crop/bin/python3 scripts/make_cover.py 5 -o dist/covers/arena_1.jpg
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent

# Reuse the existing canvas-extension helper.
sys.path.insert(0, str(SCRIPT_DIR))
from extend_canvas import extend as extend_canvas_to_min  # type: ignore  # noqa: E402

# KDP cover spec:
#   "Upload a cover with minimum dimensions of 1000 pixels in height and 625
#    pixels in width. Cover image should not exceed 10,000 pixels in height
#    and in width."
MIN_W = 625
MIN_H = 1000
MAX_DIM = 10000
DEFAULT_AUTHOR = "Preun BB"

# Didot Italic is the title face: high-contrast, fashion-cover, and readable
# at thumbnail size. Bodoni and Georgia italic are the fallbacks.
TITLE_FONT_FACE = ("/System/Library/Fonts/Supplemental/Didot.ttc", 1)
TITLE_FONT_FALLBACKS = [
    ("/System/Library/Fonts/Supplemental/Bodoni 72.ttc", 1),
    ("/System/Library/Fonts/Supplemental/Georgia Italic.ttf", 0),
]
# Small plain sans for the edition line and the byline.
AUTHOR_FONT_FACE = (str(REPO_ROOT / "assets" / "fonts" / "Manrope-Medium.ttf"), 0)
AUTHOR_FONT_FALLBACKS = [
    ("/System/Library/Fonts/Supplemental/Arial.ttf", 0),
    ("/Library/Fonts/Arial.ttf", 0),
]

TITLE_FILL = (255, 244, 240)
SUBTITLE_FILL = (255, 77, 86)
AUTHOR_FILL = (214, 204, 206)


# ---------- font / drawing helpers ----------

FontFace = tuple[str, int]  # (path, font_index)


def load_font(face: FontFace, fallbacks: list[FontFace], size: int) -> ImageFont.FreeTypeFont:
    last_err: Exception | None = None
    for path, idx in [face, *fallbacks]:
        try:
            return ImageFont.truetype(path, size=size, index=idx)
        except Exception as exc:  # noqa: BLE001
            last_err = exc
    raise RuntimeError(f"could not load any font from {[face, *fallbacks]}: {last_err}")


def measure(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont) -> tuple[int, int]:
    bbox = draw.textbbox((0, 0), text, font=font)
    return int(bbox[2] - bbox[0]), int(bbox[3] - bbox[1])


def fit_font(
    face: FontFace,
    fallbacks: list[FontFace],
    text: str,
    max_width: int,
    target_size: int,
    min_size: int = 14,
) -> ImageFont.FreeTypeFont:
    """Shrink the font 1pt at a time until the rendered text fits within max_width."""
    size = target_size
    while size > min_size:
        font = load_font(face, fallbacks, size)
        left, _, right, _ = font.getbbox(text)
        if right - left <= max_width:
            return font
        size -= 1
    return load_font(face, fallbacks, min_size)


def wrap_title(title: str) -> list[str]:
    """Break a long cover title onto readable lines.

    A colon subtitle becomes its own line. Other long titles wrap on spaces
    later, once the fitted width is known.
    """
    title = " ".join(title.split())
    if ": " in title:
        head, tail = title.split(": ", 1)
        return [head + ":", tail]
    return [title]


def wrap_to_width(
    draw: ImageDraw.ImageDraw,
    lines: list[str],
    font: ImageFont.FreeTypeFont,
    max_width: int,
) -> list[str]:
    wrapped: list[str] = []
    for line in lines:
        if measure(draw, line, font)[0] <= max_width:
            wrapped.append(line)
            continue
        words = line.split()
        current = ""
        for word in words:
            trial = word if not current else current + " " + word
            if measure(draw, trial, font)[0] <= max_width or not current:
                current = trial
            else:
                wrapped.append(current)
                current = word
        if current:
            wrapped.append(current)
    return wrapped or [""]


def fit_title_font(
    draw: ImageDraw.ImageDraw,
    title: str,
    max_width: int,
    max_height: int,
    target_size: int,
    min_size: int = 22,
) -> tuple[ImageFont.FreeTypeFont, list[str]]:
    size = target_size
    while size >= min_size:
        font = load_font(TITLE_FONT_FACE, TITLE_FONT_FALLBACKS, size)
        lines = wrap_to_width(draw, wrap_title(title), font, max_width)
        widths = [measure(draw, line, font)[0] for line in lines]
        line_h = measure(draw, "Ag", font)[1]
        gap = max(2, int(size * 0.12))
        block_h = line_h * len(lines) + gap * (len(lines) - 1)
        if lines and max(widths) <= max_width and block_h <= max_height:
            return font, lines
        size -= 1
    font = load_font(TITLE_FONT_FACE, TITLE_FONT_FALLBACKS, min_size)
    return font, wrap_to_width(draw, wrap_title(title), font, max_width)


def paint_header_glow(canvas: Image.Image, band_h: int) -> None:
    """Soft cherry wash at the top of the black title band, like the site header glow."""
    glow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    width, _ = canvas.size
    steps = max(12, band_h // 4)
    for i in range(steps):
        t = i / steps
        alpha = int(70 * (1 - t) ** 1.6)
        y0 = int(band_h * t)
        y1 = int(band_h * (i + 1) / steps) + 1
        inset = int(width * 0.08 * t)
        gdraw.rectangle((inset, y0, width - inset, y1), fill=(192, 16, 24, alpha))
    glow = glow.filter(ImageFilter.GaussianBlur(max(8, band_h // 8)))
    canvas.alpha_composite(glow)


def draw_text_with_glow(
    canvas: Image.Image,
    text: str,
    font: ImageFont.FreeTypeFont,
    xy: tuple[int, int],
    fill: tuple[int, int, int],
    glow: tuple[int, int, int, int],
    glow_blur: int = 8,
) -> None:
    """Draw text with a soft colored glow behind it (no offset — symmetric halo)."""
    glow_layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow_layer)
    gdraw.text(xy, text, font=font, fill=glow)
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(glow_blur))
    canvas.alpha_composite(glow_layer)

    text_layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    tdraw = ImageDraw.Draw(text_layer)
    tdraw.text(xy, text, font=font, fill=fill + (255,))
    canvas.alpha_composite(text_layer)


# ---------- story metadata ----------

def lookup_story(story_id: int) -> dict:
    """Return {id, title, cover} for the given story id by evaluating data/stories.js."""
    js = """
const { readFileSync } = require('fs');
const vm = require('vm');
const code = readFileSync(process.argv[1], 'utf8');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);
const target = Number(process.argv[2]);
const s = (sandbox.window.DATA_STORIES || []).find(x => Number(x.id) === target);
if (!s) { console.error('no story with id ' + target); process.exit(2); }
process.stdout.write(JSON.stringify({ id: s.id, title: s.title, cover: s.cover }));
"""
    proc = subprocess.run(
        ["node", "-e", js, str(REPO_ROOT / "data" / "stories.js"), str(story_id)],
        cwd=REPO_ROOT,
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        raise SystemExit((proc.stderr or "stories.js lookup failed").strip())
    return json.loads(proc.stdout)


def slugify(s: str) -> str:
    out: list[str] = []
    prev_dash = False
    for ch in s.lower():
        if ch.isalnum():
            out.append(ch)
            prev_dash = False
        else:
            if not prev_dash:
                out.append("-")
            prev_dash = True
    return "".join(out).strip("-")


# ---------- canvas sizing ----------

def size_canvas(src: Path, dst: Path) -> tuple[int, int]:
    """Make sure the image is between MIN_W x MIN_H and MAX_DIM in any direction.

    The artwork is never cropped: we downscale only if a side exceeds MAX_DIM,
    then extend the canvas (preserving the original pixels in the middle) to
    reach the minimum dimensions. Returns the final (width, height) saved at dst.
    """
    with Image.open(src) as img:
        w, h = img.size

    capped_path: Path | None = None
    if max(w, h) > MAX_DIM:
        scale = MAX_DIM / max(w, h)
        new_w = max(1, int(round(w * scale)))
        new_h = max(1, int(round(h * scale)))
        with Image.open(src) as img:
            scaled = img.convert("RGB").resize((new_w, new_h), Image.Resampling.LANCZOS)
        capped_path = dst.with_suffix(".__capped.jpg")
        capped_path.parent.mkdir(parents=True, exist_ok=True)
        scaled.save(capped_path, format="JPEG", quality=95, optimize=True)
        src_for_extend: Path = capped_path
    else:
        src_for_extend = src

    final_w, final_h, _, _ = extend_canvas_to_min(
        src_for_extend, dst, min_w=MIN_W, min_h=MIN_H
    )

    if capped_path is not None:
        capped_path.unlink(missing_ok=True)
    return final_w, final_h


# ---------- title / author overlay ----------

def split_cover_title(title: str) -> tuple[str, str | None]:
    title = " ".join(title.split())
    if ": " in title:
        head, tail = title.split(": ", 1)
        return head, tail
    return title, None


def fade_lower_edge(canvas: Image.Image) -> None:
    """Darken the bottom of the art so the title sits in the picture, not on a bar."""
    width, height = canvas.size
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    px = overlay.load()
    band = max(1, int(height * 0.38))
    for i in range(band):
        t = i / max(1, band - 1)
        alpha = int(205 * (t ** 1.45))
        y = height - band + i
        for x in range(width):
            px[x, y] = (6, 0, 2, alpha)
    canvas.alpha_composite(overlay)


def tracked_width(text: str, font: ImageFont.FreeTypeFont, tracking: float) -> float:
    if not text:
        return 0
    width = 0.0
    for i, ch in enumerate(text):
        width += font.getlength(ch)
        if i < len(text) - 1:
            width += tracking
    return width


def draw_centered_title(
    canvas: Image.Image,
    text: str,
    font: ImageFont.FreeTypeFont,
    y: int,
    fill: tuple[int, int, int],
) -> None:
    draw = ImageDraw.Draw(canvas)
    bbox = draw.textbbox((0, 0), text, font=font)
    text_w = bbox[2] - bbox[0]
    x = (canvas.size[0] - text_w) / 2 - bbox[0]
    shadow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    shadow_draw.text((x, y + 2), text, font=font, fill=(0, 0, 0, 190))
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(5)))
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).text((x, y), text, font=font, fill=fill + (255,))
    canvas.alpha_composite(layer)


def draw_tracked_line(
    canvas: Image.Image,
    text: str,
    font: ImageFont.FreeTypeFont,
    y: int,
    fill: tuple[int, int, int],
    tracking: float,
) -> None:
    width = tracked_width(text, font, tracking)
    x = (canvas.size[0] - width) / 2
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    cursor = x
    for ch in text:
        draw.text((cursor + 1, y + 1), ch, font=font, fill=(0, 0, 0, 140))
        draw.text((cursor, y), ch, font=font, fill=fill + (255,))
        cursor += font.getlength(ch) + tracking
    canvas.alpha_composite(layer)


def fit_cover_title(text: str, max_width: int, target_size: int) -> ImageFont.FreeTypeFont:
    size = target_size
    while size > 28:
        font = load_font(TITLE_FONT_FACE, TITLE_FONT_FALLBACKS, size)
        left, _, right, _ = font.getbbox(text)
        if right - left <= max_width:
            return font
        size -= 1
    return load_font(TITLE_FONT_FACE, TITLE_FONT_FALLBACKS, 28)


def render_overlays(image_path: Path, output_path: Path, title: str, author: str | None) -> None:
    """Set the title and byline into the lower artwork over a soft fade."""
    canvas = Image.open(image_path).convert("RGBA")
    fade_lower_edge(canvas)
    width, height = canvas.size
    max_text_w = int(width * 0.90)

    main_title, subtitle = split_cover_title(title)
    title_font = fit_cover_title(main_title, max_text_w, max(42, int(height * 0.056)))
    subtitle_font = load_font(AUTHOR_FONT_FACE, AUTHOR_FONT_FALLBACKS, max(13, int(height * 0.0105)))
    author_font = load_font(AUTHOR_FONT_FACE, AUTHOR_FONT_FALLBACKS, max(12, int(height * 0.0098)))

    title_y = height - int(height * 0.148)
    draw_centered_title(canvas, main_title, title_font, title_y, TITLE_FILL)

    if subtitle:
        draw_tracked_line(
            canvas,
            subtitle.upper(),
            subtitle_font,
            height - int(height * 0.083),
            SUBTITLE_FILL,
            tracking=max(2.0, width * 0.005),
        )

    if author:
        draw_tracked_line(
            canvas,
            author,
            author_font,
            height - int(height * 0.047),
            AUTHOR_FILL,
            tracking=max(1.0, width * 0.0018),
        )

    final = canvas.convert("RGB")
    fw, fh = final.size
    if max(fw, fh) > MAX_DIM:
        scale = MAX_DIM / max(fw, fh)
        final = final.resize(
            (max(1, int(fw * scale)), max(1, int(fh * scale))),
            Image.Resampling.LANCZOS,
        )

    output_path.parent.mkdir(parents=True, exist_ok=True)
    final.save(
        output_path, format="JPEG", quality=92, optimize=True, progressive=True
    )


def build_text_only_canvas(out_path: Path, width: int = 1600, height: int = 2560) -> None:
    """Create a dark typographic base canvas with zero AI/illustrated artwork."""
    img = Image.new("RGB", (width, height), (12, 8, 10))
    draw = ImageDraw.Draw(img, "RGBA")
    for y in range(height):
        t = y / (height - 1)
        r = int(18 + 28 * (1 - abs(t - 0.42) * 1.4))
        g = int(8 + 6 * (1 - t))
        b = int(10 + 8 * (1 - t))
        draw.line([(0, y), (width, y)], fill=(max(0, r), max(0, g), max(0, b)))
    draw.rectangle((120, 1680, width - 120, 1684), fill=(192, 16, 24, 220))
    draw.rectangle((120, 2140, width - 120, 2144), fill=(192, 16, 24, 160))
    img = img.filter(ImageFilter.GaussianBlur(0.4))
    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path, format="PNG")


# ---------- entrypoint ----------

def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument(
        "story_id",
        nargs="?",
        type=int,
        default=None,
        help="Story id from data/stories.js. Omit when --artwork or --text-only is set.",
    )
    parser.add_argument(
        "--artwork",
        default=None,
        help="Source image to letterbox and title. Skips the stories.js lookup.",
    )
    parser.add_argument(
        "--text-only",
        action="store_true",
        help="Generate a zero-AI dark typographic cover (no illustration artwork).",
    )
    parser.add_argument(
        "--title",
        default=None,
        help="Override the title text. Defaults to the story's title from stories.js.",
    )
    parser.add_argument(
        "--author",
        default=DEFAULT_AUTHOR,
        help=f"Author tagline at the bottom (default: {DEFAULT_AUTHOR!r}). Pass an empty "
        "string to omit it.",
    )
    parser.add_argument(
        "--output", "-o", default=None,
        help="Output JPEG path. Default: dist/covers/<story_slug>.jpg.",
    )
    args = parser.parse_args()

    story = None
    temp_text_art: Path | None = None
    if args.text_only:
        if args.story_id is not None:
            story = lookup_story(args.story_id)
            title_text = args.title if args.title is not None else story["title"]
        else:
            if args.title is None:
                raise SystemExit("--title or story_id is required with --text-only")
            title_text = args.title
        cover_path = None
    elif args.artwork:
        cover_path = Path(args.artwork).resolve()
        if args.title is None:
            raise SystemExit("--title is required with --artwork")
        title_text = args.title
    else:
        if args.story_id is None:
            raise SystemExit("pass a story id, --artwork, or --text-only with --title")
        story = lookup_story(args.story_id)
        cover_rel = story.get("cover")
        if not cover_rel:
            raise SystemExit(f"story {story['id']} has no cover field in data/stories.js")
        cover_path = (REPO_ROOT / cover_rel).resolve()
        title_text = args.title if args.title is not None else story["title"]
    if cover_path is not None and not cover_path.is_file():
        raise SystemExit(f"cover image not found: {cover_path}")

    if args.output:
        output_path = Path(args.output).resolve()
    else:
        # When --title is supplied, slug the output filename from it too so
        # `dist/covers/<slug>.jpg` lines up with the EPUB's <slug>.epub.
        slug = slugify(title_text) or (f"story-{story['id']}" if story else "cover")
        output_path = (REPO_ROOT / "dist" / "covers" / f"{slug}.jpg").resolve()

    output_path.parent.mkdir(parents=True, exist_ok=True)
    sized_path = output_path.with_name(output_path.stem + ".__sized.jpg")

    try:
        if args.text_only:
            temp_text_art = output_path.with_name(output_path.stem + ".__textart.png")
            build_text_only_canvas(temp_text_art)
            final_w, final_h = size_canvas(temp_text_art, sized_path)
        else:
            assert cover_path is not None
            final_w, final_h = size_canvas(cover_path, sized_path)
        render_overlays(sized_path, output_path, title_text, args.author or None)
    finally:
        sized_path.unlink(missing_ok=True)
        if temp_text_art is not None:
            temp_text_art.unlink(missing_ok=True)

    label = (
        f"text-only '{title_text}'"
        if args.text_only
        else (
            f"story {story['id']} '{story['title']}'"
            if story
            else f"artwork '{title_text}'"
        )
    )
    print(f"[ok] {label} -> {output_path} ({final_w}x{final_h})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
