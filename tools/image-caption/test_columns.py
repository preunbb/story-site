"""Run with python3 -m unittest discover -s tools/image-caption."""

import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from PIL import Image, ImageOps

from columns import arrange


class ColumnTests(unittest.TestCase):
    def test_unequal_panels_and_transparent_photo(self):
        photo = Image.new("RGBA", (9, 5), (30, 40, 50, 128))
        photo.putpixel((8, 4), (10, 20, 30, 0))
        left = Image.new("RGB", (2, 5), "red")
        right = Image.new("RGB", (6, 5), "blue")
        for stacked, size, box in [
            (False, (17, 5), (2, 0, 11, 5)),
            (True, (9, 35), (0, 22, 9, 27)),
        ]:
            with self.subTest(stacked=stacked):
                output = arrange(photo, left, right, stacked=stacked)
                self.assertEqual(output.size, size)
                self.assertEqual(output.crop(box).tobytes(), photo.tobytes())
                self.assertEqual(output.getpixel((0, 0)), (255, 0, 0, 255))
                self.assertEqual(output.getpixel((-1, -1)), (0, 0, 255, 255))

    def test_cli_orientation_and_versioning(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            photo = Image.new("RGB", (15, 10), "navy")
            photo.putpixel((0, 0), (255, 255, 255))
            exif = photo.getexif()
            exif[274] = 6  # Camera held in portrait orientation.
            photo.save(root / "photo.jpg", exif=exif)
            Image.new("RGB", (3, 5), "white").save(root / "panel.png")
            with Image.open(root / "photo.jpg") as source:
                expected = ImageOps.exif_transpose(source)
            previous = root / "stacked_v3.png"
            previous.write_bytes(b"preserve me")
            for version in (4, 5):
                subprocess.run(
                    [sys.executable, Path(__file__).with_name("columns.py").resolve(),
                     "photo.jpg", "panel.png", "panel.png"],
                    cwd=root, check=True, stdout=subprocess.PIPE,
                )
                for name, x, y in [("columns", 9, 0), ("stacked", 0, 17)]:
                    with Image.open(root / f"{name}_v{version}.png") as result:
                        region = result.crop((x, y, x + 10, y + 15))
                        self.assertEqual(region.tobytes(), expected.tobytes())
            self.assertEqual(previous.read_bytes(), b"preserve me")
