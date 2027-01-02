#!/usr/bin/env python3
"""Generate Open Graph images for daryl.sh portfolio.

Produces:
  - public/og/es/home.png     1200x630   Spanish home preview
  - public/og/en/home.png     1200x630   English home preview
  - public/og/es/default.png  1200x630   Spanish fallback
  - public/og/en/default.png  1200x630   English fallback
  - public/og/avatar.jpg      400x400    JSON-LD / OG source photo
  - public/og/avatar-168.jpg  168x168    Profile card fallback (2x of 84px)
  - public/og/avatar-168.webp 168x168    Profile card WebP
  - public/og/avatar-168.avif 168x168    Profile card AVIF

The avatar is Daryl's GitHub profile photo, hosted locally so the site
CSP (`img-src 'self' data:`) can load it. Download the source with:

  curl -fsSL -o /tmp/github-avatar.jpg \\
    "https://avatars.githubusercontent.com/u/58637116?v=4&s=460"

then run this script. OG cards composite that photo into the glass circle.

Design: matches site glassmorphism theme (dark slate background,
cyan/violet accent gradient, monospace typography).

Usage: python3 scripts/gen-og-images.py
"""

import os
import shutil
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

try:
    import pillow_avif  # noqa: F401
except ImportError:
    pillow_avif = None

REPO_ROOT = Path(__file__).resolve().parent.parent
OG_DIR = REPO_ROOT / "public" / "og"
AVATAR_PATH = OG_DIR / "avatar.jpg"
FONT_CANDIDATES = (
    "/tmp/RobotoMono.ttf",
    "/usr/share/fonts/truetype/macos/JetBrainsMono-Regular.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
    "/usr/share/fonts/truetype/noto/NotoSansMono-Regular.ttf",
)

# Theme colors (slate dark theme, matching site CSS)
BG_TOP = (15, 23, 42)          # slate-900
BG_BOTTOM = (30, 41, 59)       # slate-800
ACCENT_CYAN = (34, 211, 238)   # cyan-400
ACCENT_VIOLET = (139, 92, 246) # violet-500
TEXT_PRIMARY = (248, 250, 252) # slate-50
TEXT_SECONDARY = (148, 163, 184)  # slate-400


def resolve_font_path() -> str:
    for candidate in FONT_CANDIDATES:
        if Path(candidate).is_file():
            return candidate
    raise FileNotFoundError(
        "No monospace font found. Install Roboto Mono at /tmp/RobotoMono.ttf "
        "or a system mono font (JetBrains Mono / DejaVu Sans Mono)."
    )


def load_font(size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(resolve_font_path(), size)


def draw_gradient_bg(img: Image.Image) -> None:
    """Vertical gradient background."""
    draw = ImageDraw.Draw(img)
    w, h = img.size
    for y in range(h):
        t = y / h
        r = int(BG_TOP[0] + (BG_BOTTOM[0] - BG_TOP[0]) * t)
        g = int(BG_TOP[1] + (BG_BOTTOM[1] - BG_TOP[1]) * t)
        b = int(BG_TOP[2] + (BG_BOTTOM[2] - BG_TOP[2]) * t)
        draw.line([(0, y), (w, y)], fill=(r, g, b))


def draw_glass_circle(img: Image.Image, cx: int, cy: int, r: int) -> None:
    """Glass-effect circular avatar container."""
    draw = ImageDraw.Draw(img, "RGBA")
    # Outer soft glow
    for i in range(20, 0, -2):
        alpha = int(8 * (1 - i / 20))
        draw.ellipse(
            (cx - r - i, cy - r - i, cx + r + i, cy + r + i),
            fill=(34, 211, 238, alpha),
        )
    # Glass circle
    draw.ellipse(
        (cx - r, cy - r, cx + r, cy + r),
        fill=(255, 255, 255, 25),
        outline=(255, 255, 255, 60),
        width=4,
    )
    # Inner tint
    draw.ellipse(
        (cx - r + 10, cy - r + 10, cx + r - 10, cy + r - 10),
        fill=(34, 211, 238, 40),
    )


def load_avatar_photo() -> Image.Image:
    if not AVATAR_PATH.is_file():
        raise FileNotFoundError(
            f"Missing {AVATAR_PATH.relative_to(REPO_ROOT)}. "
            "Save the GitHub profile photo there before generating OG images."
        )
    return Image.open(AVATAR_PATH).convert("RGB")


def paste_avatar_photo(img: Image.Image, cx: int, cy: int, r: int) -> None:
    """Paste the real profile photo into the glass avatar circle."""
    inner = r - 8
    size = inner * 2
    photo = load_avatar_photo().resize((size, size), Image.Resampling.LANCZOS)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((1, 1, size - 2, size - 2), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(0.6))
    img.paste(photo, (cx - inner, cy - inner), mask)


def draw_title(img: Image.Image, title: str, y: int) -> int:
    """Draw large title, returns next y position."""
    draw = ImageDraw.Draw(img)
    font = load_font(76)
    bbox = draw.textbbox((0, 0), title, font=font)
    th = bbox[3] - bbox[1]
    draw.text((80, y), title, font=font, fill=TEXT_PRIMARY)
    return y + th + 10


def draw_subtitle(img: Image.Image, subtitle: str, y: int) -> int:
    """Draw subtitle in secondary color, returns next y."""
    draw = ImageDraw.Draw(img)
    font = load_font(38)
    draw.text((80, y), subtitle, font=font, fill=TEXT_SECONDARY)
    bbox = draw.textbbox((0, 0), subtitle, font=font)
    return y + (bbox[3] - bbox[1]) + 20


def draw_tagline(img: Image.Image, tagline: str, y: int) -> None:
    """Draw small tagline at bottom."""
    draw = ImageDraw.Draw(img)
    font = load_font(28)
    draw.text((80, y), tagline, font=font, fill=TEXT_SECONDARY)


def draw_footer(img: Image.Image, text: str) -> None:
    """Draw URL footer at bottom-right."""
    draw = ImageDraw.Draw(img)
    font = load_font(32)
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    w = img.size[0]
    draw.text((w - tw - 80, img.size[1] - 70), text, font=font, fill=ACCENT_CYAN)


def make_og_image(
    out_path: Path,
    title: str,
    subtitle: str,
    tagline: str,
    accent_color: tuple[int, int, int] = ACCENT_CYAN,
) -> None:
    """Render a 1200x630 OG image."""
    img = Image.new("RGB", (1200, 630), BG_TOP)
    draw_gradient_bg(img)

    # Decorative top accent stripe
    draw = ImageDraw.Draw(img, "RGBA")
    draw.rectangle((0, 0, 1200, 6), fill=accent_color)

    # Avatar circle top-right
    draw_glass_circle(img, 1010, 180, 130)
    paste_avatar_photo(img, 1010, 180, 130)

    # Title block
    y = 200
    y = draw_title(img, title, y)
    y = draw_subtitle(img, subtitle, y)

    # Tagline below
    draw_tagline(img, tagline, y + 30)

    # URL footer
    draw_footer(img, "daryl.sh")

    img.save(out_path, "PNG", optimize=True, compress_level=9)
    _compress_png(out_path)
    size_kb = os.path.getsize(out_path) / 1024
    print(f"  -> {out_path.relative_to(REPO_ROOT)} ({size_kb:.1f} KB)")


def _compress_png(path: Path) -> None:
    pngquant = shutil.which("pngquant")
    if not pngquant:
        return
    quantized = path.with_suffix(".quant.png")
    result = subprocess.run(
        [pngquant, "--quality", "70-90", "--speed", "1", "--force", "--output", str(quantized), str(path)],
        check=False,
        capture_output=True,
    )
    if result.returncode == 0 and quantized.is_file():
        quantized.replace(path)


def make_avatar(out_path: Path) -> None:
    """Write a 400x400 optimized JPEG of the GitHub profile photo."""
    img = load_avatar_photo()
    if img.size != (400, 400):
        img = img.resize((400, 400), Image.Resampling.LANCZOS)
    img.save(out_path, "JPEG", quality=85, optimize=True, progressive=True)
    size_kb = os.path.getsize(out_path) / 1024
    print(f"  -> {out_path.relative_to(REPO_ROOT)} ({size_kb:.1f} KB)")


def make_avatar_display(source: Path) -> None:
    """Write 168x168 JPEG/WebP/AVIF variants for the 84px profile card."""
    img = Image.open(source).convert("RGB").resize((168, 168), Image.Resampling.LANCZOS)
    jpeg_path = OG_DIR / "avatar-168.jpg"
    webp_path = OG_DIR / "avatar-168.webp"
    avif_path = OG_DIR / "avatar-168.avif"
    img.save(jpeg_path, "JPEG", quality=78, optimize=True, progressive=True)
    img.save(webp_path, "WEBP", quality=72, method=6)
    try:
        img.save(avif_path, "AVIF", quality=55)
    except Exception:
        avifenc = shutil.which("avifenc")
        if not avifenc:
            raise
        png_tmp = OG_DIR / "avatar-168.tmp.png"
        img.save(png_tmp, "PNG")
        subprocess.run(
            [avifenc, "--min", "20", "--max", "32", str(png_tmp), str(avif_path)],
            check=True,
        )
        png_tmp.unlink(missing_ok=True)
    for path in (jpeg_path, webp_path, avif_path):
        size_kb = os.path.getsize(path) / 1024
        print(f"  -> {path.relative_to(REPO_ROOT)} ({size_kb:.1f} KB)")


def main() -> None:
    OG_DIR.mkdir(parents=True, exist_ok=True)
    (OG_DIR / "es").mkdir(exist_ok=True)
    (OG_DIR / "en").mkdir(exist_ok=True)

    print("Generating OG images...")

    # Avatar first so OG cards can composite the real photo.
    make_avatar(AVATAR_PATH)
    make_avatar_display(AVATAR_PATH)

    # ES home
    make_og_image(
        OG_DIR / "es" / "home.png",
        title="Daryl Mendoza",
        subtitle="Ingeniero DevOps multicloud",
        tagline="AWS . GCP . Kubernetes . Terraform . CI/CD . GitHub Actions",
    )
    # EN home
    make_og_image(
        OG_DIR / "en" / "home.png",
        title="Daryl Mendoza",
        subtitle="Multicloud DevOps Engineer",
        tagline="AWS . GCP . Kubernetes . Terraform . CI/CD . GitHub Actions",
        accent_color=ACCENT_VIOLET,
    )

    # ES default
    make_og_image(
        OG_DIR / "es" / "default.png",
        title="Daryl Mendoza",
        subtitle="Portafolio",
        tagline="Ingeniero DevOps / SRE en CDMX",
    )
    # EN default
    make_og_image(
        OG_DIR / "en" / "default.png",
        title="Daryl Mendoza",
        subtitle="Personal site",
        tagline="DevOps / SRE Engineer in Mexico City",
        accent_color=ACCENT_VIOLET,
    )

    print("Done.")


if __name__ == "__main__":
    main()
