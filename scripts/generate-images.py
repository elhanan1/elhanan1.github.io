#!/usr/bin/env python3
"""
Generate the two image sizes the portfolio uses, from your originals.

Drop your original images into assets/originals/ (named after the work,
e.g. lamp.jpg, then lamp-2.jpg, lamp-3.jpg for gallery images) and run:

    python3 scripts/generate-images.py

For each originals/<name>.<ext> it writes:
  - assets/img/<name>-medium.webp   600px wide, the feed cards and galleries
  - assets/img/<name>-full.webp     1600px wide, the project page
    or <name>-full.jpg              whichever of the two came out smaller
An animated file — a GIF, or a WebP that turns out to hold more than one
frame — is copied across untouched, animation intact.

The large one is written both ways and the smaller file kept, which is
what the studio (admin.html) does with the same photograph. On these
photographs WebP wins every time and by a lot — a noisy 1600px
photograph is around 900KB of JPEG and around 300KB of WebP, on a card
that is a photograph behind a drawn line.

It then prints, for every image, the block data/works.js wants — paths
and the medium's pixel size, which is the shape the page holds open
while the photo loads. Paste it into the work's `images`, or into a
gallery item. The studio (admin.html) writes exactly the same files and
the same fields; this is the same job done from a terminal.

Requires Pillow:  pip3 install Pillow
"""
import json
import shutil
import sys
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    print("Pillow is required. Install it with:\n  pip3 install Pillow")
    sys.exit(1)

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "assets" / "originals"
OUT_DIR = ROOT / "assets" / "img"

# The same two widths as MEDIUM_WIDTH / FULL_WIDTH in admin.html and in
# shared.js, which is where the browser is told what each file is worth.
# Change one and change all three.
MEDIUM_WIDTH = 600
FULL_WIDTH = 1600
MEDIUM_QUALITY = 78
FULL_QUALITY = 85
# WebP's scale is not JPEG's: 80 here is about the same picture as 85
# there, in a fraction of the bytes.
FULL_WEBP_QUALITY = 80

STILL_EXT = {".jpg", ".jpeg", ".png", ".webp"}
COPIED_EXT = {".gif"}


def is_animated(path):
    """Whether this file holds more than one frame.

    A GIF is animation's format and is taken at its word; a WebP is
    both formats at once, and the only way to know which one is in
    front of you is to ask the file. Resizing an animated one would
    keep its first frame and throw the rest away, so it matters.
    """
    if path.suffix.lower() in COPIED_EXT:
        return True
    try:
        with Image.open(path) as img:
            return getattr(img, "n_frames", 1) > 1
    except Exception:
        return False


def resize_to_width(img, width):
    if img.width <= width:
        return img.copy()
    ratio = width / img.width
    height = max(1, round(img.height * ratio))
    return img.resize((width, height), Image.LANCZOS)


def load_source(path):
    """Open an image, keeping its alpha channel if it has one.

    A cut-out PNG carries its own transparency, and the pixels underneath
    it are usually black. Flattening it onto a colour here would bake a
    backdrop into the file that can only suit one of the site's two
    themes, so keep the alpha and let the page put a surface behind it.
    """
    img = Image.open(path)
    # A photo from a phone is often stored sideways with an Orientation
    # tag saying which way is up. Browsers honour that tag; a resized
    # copy of the pixels does not carry it, so the photo has to be
    # turned here or it lands on the site on its side.
    img = ImageOps.exif_transpose(img)
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        return img.convert("RGBA")
    return img.convert("RGB")


def process_still(path):
    """Returns the `images` block for one photograph."""
    name = path.stem
    img = load_source(path)
    transparent = img.mode == "RGBA"

    medium = resize_to_width(img, MEDIUM_WIDTH)
    medium_path = OUT_DIR / f"{name}-medium.webp"
    medium.save(medium_path, "WEBP", quality=MEDIUM_QUALITY)

    full = resize_to_width(img, FULL_WIDTH)
    full_path = OUT_DIR / f"{name}-full.webp"
    full.save(full_path, "WEBP", quality=FULL_WEBP_QUALITY, method=6)
    if not transparent:
        # JPEG has no alpha channel, so a cut-out has nothing to
        # compare against and keeps its WebP form. Everything else is
        # written both ways and the smaller file kept.
        rival = OUT_DIR / f"{name}-full.jpg"
        full.save(rival, "JPEG", quality=FULL_QUALITY)
        if rival.stat().st_size < full_path.stat().st_size:
            full_path.unlink()
            full_path = rival
        else:
            rival.unlink()

    block = {
        "medium": str(medium_path.relative_to(ROOT)),
        "full": str(full_path.relative_to(ROOT)),
        "w": medium.width,
        "h": medium.height,
    }
    if transparent:
        block["cutout"] = True
    return block, [medium_path, full_path]


def process_copied(path):
    """An animated file: one size, as it came. Re-encoding would flatten it."""
    name = path.stem
    out = OUT_DIR / f"{name}{path.suffix.lower()}"
    if path.resolve() != out.resolve():
        shutil.copyfile(path, out)
    with Image.open(out) as img:
        w, h = img.size
    return {
        "medium": str(out.relative_to(ROOT)),
        "full": str(out.relative_to(ROOT)),
        "w": w,
        "h": h,
    }, [out]


def main():
    if not SRC_DIR.exists():
        print(f"No originals folder found at {SRC_DIR}")
        sys.exit(1)

    sources = sorted(
        p for p in SRC_DIR.iterdir()
        if p.suffix.lower() in STILL_EXT | COPIED_EXT
    )
    if not sources:
        print(f"No images found in {SRC_DIR}. Drop your photos there and re-run.")
        sys.exit(0)

    OUT_DIR.mkdir(parents=True, exist_ok=True)

    blocks = {}
    for path in sources:
        if is_animated(path):
            block, written = process_copied(path)
        else:
            block, written = process_still(path)
        blocks[path.stem] = block
        for out in written:
            size = out.stat().st_size / 1024
            print(f"  {out.relative_to(ROOT)}  ({size:.0f} KB)")

    print("\nFor data/works.js — a work's `images`, or a gallery item:\n")
    for name, block in blocks.items():
        print(f"  // {name}")
        print("  " + json.dumps(block, indent=2).replace("\n", "\n  "))
        print()


if __name__ == "__main__":
    main()
