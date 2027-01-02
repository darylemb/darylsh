#!/usr/bin/env python3
"""Generate the daryl.sh favicon set from Space Grotesk Bold."""

from __future__ import annotations

from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
FONT_WOFF2 = (
    ROOT
    / "node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2"
)
VIOLET = (109, 74, 255, 255)
LIME = (200, 245, 78, 255)
WHITE = (255, 255, 255, 255)


def load_ttf(dest: Path) -> Path:
    font = TTFont(FONT_WOFF2)
    font.flavor = None
    font.save(dest)
    return dest


def glyph_path(ttf: Path, view: float = 64.0) -> str:
    font = TTFont(ttf)
    glyphs = font.getGlyphSet()
    glyph = glyphs["d"]
    bounds_pen = BoundsPen(glyphs)
    glyph.draw(bounds_pen)
    xmin, ymin, xmax, ymax = bounds_pen.bounds
    gw, gh = xmax - xmin, ymax - ymin
    target_h = view * 0.62
    scale = target_h / gh
    # SVG y grows downward; font y grows upward.
    tx = (view - gw * scale) / 2 - xmin * scale - view * 0.04
    ty = (view + gh * scale) / 2 + ymin * scale - view * 0.03
    svg_pen = SVGPathPen(glyphs)
    transform = TransformPen(svg_pen, (scale, 0, 0, -scale, tx, ty))
    glyph.draw(transform)
    return svg_pen.getCommands()


def write_svg(path_d: str) -> None:
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="d">
  <style>
    .bg {{ fill: #6D4AFF; }}
    .mark {{ fill: #FFFFFF; }}
    .accent {{ fill: #C8F54E; }}
    @media (prefers-color-scheme: dark) {{
      .bg {{ fill: #5B45D6; }}
      .mark {{ fill: #F4F5FA; }}
    }}
  </style>
  <rect class="bg" width="64" height="64" rx="14"/>
  <path class="mark" d="{path_d}"/>
  <rect class="accent" x="46.1" y="46.1" width="11.5" height="11.5" rx="2.8"/>
</svg>
"""
    (PUBLIC / "favicon.svg").write_text(svg, encoding="utf-8")


def render_png(ttf: Path, size: int) -> Image.Image:
    scale = 8
    canvas = size * scale
    img = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    radius = int(canvas * 0.22)
    draw.rounded_rectangle((0, 0, canvas - 1, canvas - 1), radius=radius, fill=VIOLET)

    font = ImageFont.truetype(str(ttf), int(canvas * 0.70))
    bbox = draw.textbbox((0, 0), "d", font=font)
    width, height = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = (canvas - width) / 2 - bbox[0] - canvas * 0.04
    y = (canvas - height) / 2 - bbox[1] - canvas * 0.03
    draw.text((x, y), "d", font=font, fill=WHITE)

    tile = int(canvas * 0.18)
    pad = int(canvas * 0.10)
    x0 = canvas - pad - tile
    y0 = canvas - pad - tile
    draw.rounded_rectangle(
        (x0, y0, x0 + tile, y0 + tile),
        radius=max(2, tile // 4),
        fill=LIME,
    )
    return img.resize((size, size), Image.Resampling.LANCZOS)


def main() -> None:
    ttf = load_ttf(Path("/tmp/SpaceGrotesk-Bold.ttf"))
    write_svg(glyph_path(ttf))

    icon16 = render_png(ttf, 16)
    icon32 = render_png(ttf, 32)
    icon16.save(PUBLIC / "favicon-16.png")
    icon32.save(PUBLIC / "favicon-32.png")
    icon32.save(
        PUBLIC / "favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32)],
        append_images=[icon16],
    )
    render_png(ttf, 180).save(PUBLIC / "apple-touch-icon.png")
    render_png(ttf, 192).save(PUBLIC / "icon-192.png")
    render_png(ttf, 512).save(PUBLIC / "icon-512.png")
    print("wrote favicon set to", PUBLIC)


if __name__ == "__main__":
    main()
