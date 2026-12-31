#!/usr/bin/env python3
"""Place two prepared caption panels beside a photo for every screen size."""

from __future__ import annotations

import argparse
import re
from pathlib import Path

from PIL import Image, ImageOps


def load_image(path: Path) -> Image.Image:
    with Image.open(path) as source:
        if getattr(source, "n_frames", 1) != 1:
            raise ValueError(f"{path}: expected a still image")
        oriented = ImageOps.exif_transpose(source)
        alpha = "A" in oriented.getbands() or "transparency" in oriented.info
        return oriented.convert("RGBA" if alpha else "RGB")


def arrange(photo: Image.Image, left: Image.Image, right: Image.Image) -> Image.Image:
    """Keep the photo at native size. Only the two text panels are scaled."""
    def panel_size(panel: Image.Image) -> tuple[int, int]:
        return max(1, round(panel.width * photo.height / panel.height)), photo.height

    first, last = panel_size(left), panel_size(right)
    size = (first[0] + photo.width + last[0], photo.height)
    if Image.MAX_IMAGE_PIXELS and size[0] * size[1] > Image.MAX_IMAGE_PIXELS:
        raise ValueError(f"Layout would be {size[0]} × {size[1]}. Check panel orientation and size.")

    mode = "RGBA" if any(im.mode == "RGBA" for im in (photo, left, right)) else "RGB"
    result = Image.new(mode, size)
    offset = 0
    for image, dimensions in ((left, first), (photo, photo.size), (right, last)):
        if image.size != dimensions:
            image = image.resize(dimensions, Image.Resampling.LANCZOS)
        result.paste(image, (offset, 0))
        offset += dimensions[0]
    return result


def export(photo: Image.Image, left: Image.Image, right: Image.Image, directory: Path) -> None:
    directory.mkdir(parents=True, exist_ok=True)
    versions = [
        int(match[1])
        for path in directory.iterdir()
        if (match := re.fullmatch(r"columns_v(\d+)\.png", path.name, re.I))
    ]
    version = max(versions, default=0) + 1
    path = directory / f"columns_v{version}.png"
    image = arrange(photo, left, right)
    with path.open("xb") as output:
        image.save(output, format="PNG", icc_profile=photo.info.get("icc_profile"))
    print(f"{path}  {image.width} × {image.height}")
    image.close()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("photo", type=Path, help="Complete standalone photo")
    parser.add_argument("left", type=Path, help="Left caption image")
    parser.add_argument("right", type=Path, help="Right caption image")
    parser.add_argument("--out-dir", type=Path, help="Output folder (default: beside photo)")
    args = parser.parse_args()
    try:
        photo, left, right = (load_image(p.expanduser()) for p in (args.photo, args.left, args.right))
        export(photo, left, right, (args.out_dir or args.photo.parent).expanduser())
    except (OSError, ValueError, Image.DecompressionBombError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
