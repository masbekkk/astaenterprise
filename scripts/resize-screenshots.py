"""Generate responsive previews; full-size screenshots remain unchanged.

Run with Python and Pillow: python scripts/resize-screenshots.py
The generated WebP files are checked in, so builds do not require Pillow.
"""
from pathlib import Path

from PIL import Image

screenshots = Path(__file__).resolve().parent.parent / 'public/assets/screenshots'
for name in ('dashboard', 'inventory', 'pos', 'buyback', 'reports'):
    with Image.open(screenshots / f'{name}.png') as original:
        for width in (480, 768, 1024):
            height = round(original.height * width / original.width)
            preview = original.resize((width, height), Image.Resampling.LANCZOS)
            preview.save(screenshots / f'{name}-{width}.webp', 'WEBP', quality=85, method=6)
