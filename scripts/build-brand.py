"""
Builds the brand assets from the real fonts, Instrument Sans (monogram) and Familjen Grotesk (docs/design/08-imagery-and-identity.md).

    python -I scripts/build-brand.py

Outputs (all regenerated; don't edit by hand):
  assets/fonts/static/*.ttf          exact static instances, used by the OG image route
  assets/brand/monogram*.svg         "KP" monogram, outlined (no font needed to display)
  assets/brand/monogram-512.png      raster for profile pictures
  src/app/icon.svg                   favicon (modern browsers)
  src/app/favicon.ico                16/32/48 px fallback
  src/app/apple-icon.png             180 px, iOS home screen
  src/components/site/monogram-paths.ts  path data for the <Monogram> component

Requires fontTools and Pillow.
"""

from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
INSTRUMENT = ROOT / "assets/fonts/InstrumentSans[wdth,wght].ttf"
FAMILJEN = ROOT / "assets/fonts/FamiljenGrotesk[wght].ttf"
STATIC = ROOT / "assets/fonts/static"
BRAND = ROOT / "assets/brand"
APP = ROOT / "src/app"

# The site's night, light and ink (globals.css).
NIGHT = "#07303a"
LIT = "#ffc857"
DAY = "#e8f0ed"
INK = "#07303a"
WHITE = "#ffffff"

# Static instances: name -> (variable font, axes).
INSTANCES = {
    "InstrumentSans-W78-Bold": (INSTRUMENT, {"wdth": 78, "wght": 700}),
    "FamiljenGrotesk-Medium": (FAMILJEN, {"wght": 500}),
    "FamiljenGrotesk-SemiBold": (FAMILJEN, {"wght": 600}),
}

CAP_RATIO = 0.46  # cap height as a share of the square
RADIUS_RATIO = 0.2  # corner radius as a share of the square
TRACKING = -0.02  # em

# The favicon: a K whose raised arm is a light (ADR 0042). Even numbers on a 32-unit grid land on
# whole pixels at 16 px, which keeps the stem sharp in a browser tab.
ICON_GRID = 32
ICON_RADIUS = 7
ICON_STEM = [(6, 6), (12, 6), (12, 26), (6, 26)]
ICON_LEG = [(12, 17), (16.5, 13), (27, 26), (19.5, 26)]
ICON_LIGHT = (22, 10, 5)  # centre x, centre y, radius


def build_instances():
    STATIC.mkdir(parents=True, exist_ok=True)
    for name, (variable, axes) in INSTANCES.items():
        # recalcTimestamp=False keeps the output byte-identical between runs.
        source = TTFont(variable, recalcTimestamp=False)
        font = instantiateVariableFont(source, axes)
        font.save(STATIC / f"{name}.ttf")
    return STATIC / "InstrumentSans-W78-Bold.ttf"


def layout(font_path):
    """Positions K and P in font units inside a square, centred on ink and cap height."""
    font = TTFont(font_path)
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()
    upm = font["head"].unitsPerEm
    cap = font["OS/2"].sCapHeight
    side = cap / CAP_RATIO

    names = [cmap[ord(c)] for c in "KP"]
    pens, x = [], 0.0
    for i, name in enumerate(names):
        pens.append((name, x))
        x += glyphs[name].width + (TRACKING * upm if i == 0 else 0)

    bounds = BoundsPen(glyphs)
    for name, dx in pens:
        glyphs[name].draw(TransformPen(bounds, (1, 0, 0, 1, dx, 0)))
    x_min, _, x_max, _ = bounds.bounds
    offset_x = (side - (x_max - x_min)) / 2 - x_min
    baseline = (side + cap) / 2

    svg_pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
    for name, dx in pens:
        # Font units are y-up; SVG is y-down.
        glyphs[name].draw(TransformPen(svg_pen, (1, 0, 0, -1, offset_x + dx, baseline)))
    return {"side": side, "path": svg_pen.getCommands()}


def svg(geo, letters, background=None, rounded=True):
    s = f"{geo['side']:.1f}".rstrip("0").rstrip(".")
    rx = f"{geo['side'] * RADIUS_RATIO:.1f}" if rounded else "0"
    rect = f'<rect width="{s}" height="{s}" rx="{rx}" fill="{background}"/>' if background else ""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s} {s}">'
        f"{rect}<path fill=\"{letters}\" d=\"{geo['path']}\"/></svg>\n"
    )


def raster(font_path, px, supersample=8):
    """The monogram as an image, `px` pixels wide."""
    font_file = TTFont(font_path)
    upm, cap = font_file["head"].unitsPerEm, font_file["OS/2"].sCapHeight
    size = px * supersample
    scale = size / (cap / CAP_RATIO)
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=size * RADIUS_RATIO, fill=NIGHT)
    font = ImageFont.truetype(str(font_path), size=round(upm * scale))
    left, _, right, _ = draw.textbbox((0, 0), "KP", font=font, anchor="ls")
    x = (size - (right - left)) / 2 - left
    baseline = (size + cap * scale) / 2
    draw.text((round(x), round(baseline)), "KP", font=font, fill=LIT, anchor="ls")
    return image.resize((px, px), Image.LANCZOS)


def icon_svg():
    paths = "".join(
        "M" + "L".join(f"{x} {y}" for x, y in shape) + "Z" for shape in (ICON_STEM, ICON_LEG)
    )
    x, y, r = ICON_LIGHT
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ICON_GRID} {ICON_GRID}">'
        f'<rect width="{ICON_GRID}" height="{ICON_GRID}" rx="{ICON_RADIUS}" fill="{NIGHT}"/>'
        f'<path fill="{DAY}" d="{paths}"/><circle cx="{x}" cy="{y}" r="{r}" fill="{LIT}"/></svg>\n'
    )


def icon_raster(px, rounded=True, supersample=16):
    k = px * supersample / ICON_GRID
    image = Image.new("RGBA", (px * supersample,) * 2, (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    edge = px * supersample - 1
    draw.rounded_rectangle((0, 0, edge, edge), radius=ICON_RADIUS * k if rounded else 0, fill=NIGHT)
    for shape in (ICON_STEM, ICON_LEG):
        draw.polygon([(x * k, y * k) for x, y in shape], fill=DAY)
    x, y, r = ICON_LIGHT
    draw.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=LIT)
    return image.resize((px, px), Image.LANCZOS)


def write(path, text):
    """UTF-8 with LF line endings on every OS, so regenerating never creates a diff."""
    path.write_text(text, encoding="utf-8", newline="\n")


def main():
    bold = build_instances()
    geo = layout(bold)

    BRAND.mkdir(parents=True, exist_ok=True)
    write(BRAND / "monogram.svg", svg(geo, LIT, NIGHT))
    write(BRAND / "monogram-ink.svg", svg(geo, INK))
    write(BRAND / "monogram-white.svg", svg(geo, WHITE))
    write(APP / "icon.svg", icon_svg())

    raster(bold, 512).save(BRAND / "monogram-512.png", optimize=True)
    icon_raster(180, rounded=False).convert("RGB").save(APP / "apple-icon.png", optimize=True)
    icons = [icon_raster(px) for px in (48, 32, 16)]
    icons[0].save(APP / "favicon.ico", sizes=[(48, 48), (32, 32), (16, 16)], append_images=icons[1:])

    side = f"{geo['side']:.1f}".rstrip("0").rstrip(".")
    write(
        ROOT / "src/components/site/monogram-paths.ts",
        "// Generated by scripts/build-brand.py from Instrument Sans (wdth 78, wght 700). Don't edit.\n"
        f'export const monogramViewBox = "0 0 {side} {side}";\n'
        f"export const monogramSide = {side};\n"
        f"export const monogramRadius = {geo['side'] * RADIUS_RATIO:.1f};\n"
        f'export const monogramLetters =\n  "{geo["path"]}";\n',
    )
    print(f"Built brand assets (square {side} units).")


if __name__ == "__main__":
    main()
