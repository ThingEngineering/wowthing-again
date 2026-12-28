#!/usr/bin/env python3
"""Regenerates font_data.blood and icon_data.blood.

Usage: python3 tools/gen_assets.py LUCIDE_ICONS_DIR

Fonts: assets/fonts/*.ttf are Inter 4.1 (OFL) subset to Latin, Cyrillic and UI
punctuation; the text cuts map digits to their tabular forms because Blood 0.0.25
has no OpenType feature switch on Linux or Windows. Icons: Lucide 0.469 (ISC).
"""
import base64, math, pathlib, re, sys
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = [("text_regular", "Inter-Regular"), ("text_medium", "Inter-Medium"),
         ("text_semibold", "Inter-SemiBold"), ("display_medium", "InterDisplay-Medium"),
         ("display_semibold", "InterDisplay-SemiBold")]
# Lucide has no horse: a horseshoe on the same 24 x 24 grid, 2 pt round strokes.
HORSESHOE = ("M8.2 20.5H4.6C3.2 17.8 2.5 15 2.5 12a9.5 9.5 0 0 1 19 0c0 3-.7 5.8-2.1 8.5h-3.6"
             "c1.1-2.8 1.7-5.6 1.7-8.5a5.5 5.5 0 0 0-11 0c0 2.9 .6 5.7 1.7 8.5z")
ICONS = {
    "Dashboard": "layout-dashboard", "People": "users", "Person": "user-round", "Key": "key-round",
    "Time": "clock", "Check": "list-checks", "Grid": "table-2", "Gem": "gem", "Book": "book-open",
    "Hammer": "hammer", "Trophy": "trophy", "Bag": "package", "Gavel": "gavel", "Shield": "shield",
    "Sliders": "sliders-horizontal", "Gear": "settings", "Search": "search", "Split": "panel-left",
    "ChevronRight": "chevron-right", "ChevronDown": "chevron-down", "UpDown": "chevrons-up-down",
    "Refresh": "refresh-cw", "Upload": "upload", "Download": "download", "Cloud": "cloud",
    "Close": "x", "Tick": "check", "Done": "circle-check", "Todo": "circle-dashed", "Ring": "circle",
    "Gold": "coins", "Star": "star", "Pin": "pin", "Hide": "eye-off", "Calendar": "calendar-clock",
    "Swords": "swords", "Shirt": "shirt", "Paw": "paw-print", "Mount": HORSESHOE, "Toy": "toy-brick",
    "House": "house", "Wand": "wand-sparkles", "Crown": "crown", "Palette": "palette",
    "Scroll": "scroll-text", "Layers": "layers", "ArrowUp": "arrow-up", "ArrowDown": "arrow-down",
    "ArrowUpRight": "arrow-up-right", "ArrowRight": "arrow-right", "ArrowLeft": "arrow-left",
    "TrendUp": "trending-up", "TrendDown": "trending-down", "Filter": "list-filter", "More": "ellipsis",
    "Plug": "plug", "Database": "database", "Globe": "globe", "Folder": "folder-open", "Info": "info",
    "Alert": "triangle-alert", "Lock": "lock", "Backpack": "backpack", "Bank": "landmark",
    "Image": "image", "Zap": "zap", "Target": "target", "Hourglass": "hourglass", "Skull": "skull",
    "Gift": "gift", "Map": "map", "Store": "store", "Compass": "compass", "Sparkle": "sparkles",
    "Heart": "heart", "Tag": "tag", "SignOut": "log-out", "Link": "link",
}

def arc(x1, y1, rx, ry, phi, large, sweep, x2, y2):
    """SVG elliptical arc -> cubic segments (SVG 1.1 appendix F.6)."""
    if rx == 0 or ry == 0: return [("L", x1, y1, x2, y2)]
    phi = math.radians(phi); c, s = math.cos(phi), math.sin(phi)
    dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
    xp, yp = c * dx + s * dy, -s * dx + c * dy
    rx, ry = abs(rx), abs(ry)
    lam = xp * xp / rx / rx + yp * yp / ry / ry
    if lam > 1: rx *= math.sqrt(lam); ry *= math.sqrt(lam)
    num = rx*rx*ry*ry - rx*rx*yp*yp - ry*ry*xp*xp
    k = math.sqrt(max(0, num / (rx*rx*yp*yp + ry*ry*xp*xp))) * (-1 if large == sweep else 1)
    cxp, cyp = k * rx * yp / ry, -k * ry * xp / rx
    cx, cy = c * cxp - s * cyp + (x1 + x2) / 2, s * cxp + c * cyp + (y1 + y2) / 2
    a0 = math.atan2((yp - cyp) / ry, (xp - cxp) / rx)
    d = math.atan2((-yp - cyp) / ry, (-xp - cxp) / rx) - a0
    if sweep and d < 0: d += 2 * math.pi
    if not sweep and d > 0: d -= 2 * math.pi
    n = max(1, math.ceil(abs(d) / (math.pi / 2) - 1e-6)); step = d / n; t = 4 / 3 * math.tan(step / 4)
    pt = lambda u, v: (c * rx * u - s * ry * v + cx, s * rx * u + c * ry * v + cy)
    out, px, py = [], x1, y1
    for i in range(n):
        a, b = a0 + i * step, a0 + (i + 1) * step
        p1 = pt(math.cos(a) - t * math.sin(a), math.sin(a) + t * math.cos(a))
        p2 = pt(math.cos(b) + t * math.sin(b), math.sin(b) - t * math.cos(b))
        p3 = (x2, y2) if i == n - 1 else pt(math.cos(b), math.sin(b))
        out.append(("C", px, py, *p1, *p2, *p3)); px, py = p3
    return out

def path(d):
    toks = re.findall(r"[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?", d)
    out, i, cmd = [], 0, ""
    x = y = sx = sy = 0.0; last = None
    # Arc flags may be glued to the next number ("a2 2 0 012 2").
    def num():
        nonlocal i
        v = float(toks[i]); i += 1; return v
    def flag():
        nonlocal i
        t = toks[i]
        if t in ("0", "1"): i += 1; return int(t)
        toks[i] = t[1:]; return int(t[0])
    while i < len(toks):
        if toks[i].isalpha(): cmd = toks[i]; i += 1
        rel = cmd.islower(); c = cmd.upper(); ox, oy = (x, y) if rel else (0, 0); keep = None
        if c == "Z":
            if (x, y) != (sx, sy): out.append(("L", x, y, sx, sy))
            x, y = sx, sy
        elif c == "M":
            x, y = ox + num(), oy + num(); sx, sy = x, y; cmd = "l" if rel else "L"
        elif c in "LHV":
            nx = ox + num() if c != "V" else x
            ny = oy + num() if c != "H" else y
            out.append(("L", x, y, nx, ny)); x, y = nx, ny
        elif c in "CS":
            if c == "C": x1, y1 = ox + num(), oy + num()
            else: x1, y1 = (2 * x - last[0], 2 * y - last[1]) if last else (x, y)
            x2, y2, nx, ny = ox + num(), oy + num(), ox + num(), oy + num()
            out.append(("C", x, y, x1, y1, x2, y2, nx, ny)); x, y = nx, ny; keep = (x2, y2)
        elif c == "Q":
            qx, qy, nx, ny = ox + num(), oy + num(), ox + num(), oy + num()
            out.append(("C", x, y, x + 2/3*(qx-x), y + 2/3*(qy-y), nx + 2/3*(qx-nx), ny + 2/3*(qy-ny), nx, ny)); x, y = nx, ny
        elif c == "A":
            rx, ry, phi, lf, sf = num(), num(), num(), flag(), flag()
            nx, ny = ox + num(), oy + num()
            out += arc(x, y, rx, ry, phi, lf, sf, nx, ny); x, y = nx, ny
        else: raise SystemExit(f"unsupported command {cmd}")
        last = keep
    return out

def segments(svg):
    out = []
    for el in ET.parse(svg).getroot():
        tag = el.tag.split("}")[1]; g = lambda k, d=0.0: float(el.get(k, d))
        if tag == "path": out += path(el.get("d"))
        elif tag == "circle": out.append(("O", g("cx"), g("cy"), g("r")))
        elif tag == "ellipse":
            cx, cy, rx, ry = g("cx"), g("cy"), g("rx"), g("ry")
            out += path(f"M{cx-rx} {cy}A{rx} {ry} 0 1 0 {cx+rx} {cy}A{rx} {ry} 0 1 0 {cx-rx} {cy}")
        elif tag == "line": out.append(("L", g("x1"), g("y1"), g("x2"), g("y2")))
        elif tag in ("polyline", "polygon"):
            p = [float(v) for v in re.split(r"[ ,]+", el.get("points").strip())]
            q = list(zip(p[::2], p[1::2])) + ([(p[0], p[1])] if tag == "polygon" else [])
            out += [("L", *a, *b) for a, b in zip(q, q[1:])]
        elif tag == "rect":
            x, y, w, h = g("x"), g("y"), g("width"), g("height"); r = g("rx", el.get("ry", 0))
            out += path(f"M{x+r} {y}H{x+w-r}A{r} {r} 0 0 1 {x+w} {y+r}V{y+h-r}A{r} {r} 0 0 1 {x+w-r} {y+h}"
                        f"H{x+r}A{r} {r} 0 0 1 {x} {y+h-r}V{y+r}A{r} {r} 0 0 1 {x+r} {y}Z")
        else: raise SystemExit(f"unsupported element {tag} in {svg}")
    return out

def main():
    head = "namespace wowthing\n\n// Generated by tools/gen_assets.py. Do not edit.\n"
    body = head + "// Inter 4.1, SIL Open Font License 1.1: see assets/fonts/OFL.txt.\n"
    for name, file in FONTS:
        raw = (ROOT / "assets/fonts" / f"{file}.ttf").read_bytes()
        body += f"\nconst FONT_{name.upper()}_LEN: u64 = {len(raw)}\n"
        body += f'const FONT_{name.upper()}: str = "{base64.b64encode(raw).decode()}"\n'
    (ROOT / "font_data.blood").write_text(body)
    src = pathlib.Path(sys.argv[1])
    body = head + "// Lucide 0.469, ISC license: see assets/LUCIDE-LICENSE.txt.\n"
    body += "// Segments on a 24 x 24 grid in hundredths: L x y x y, C four points, O centre and radius.\n\n"
    names = list(ICONS)
    body += "@derive(Copy, Eq)\nenum Glyph {\n"
    for i in range(0, len(names), 8): body += "    " + ", ".join(names[i:i+8]) + ",\n"
    body += "}\n\nfn glyph_segments(glyph: Glyph) -> str {\n    match glyph {\n"
    for name, file in ICONS.items():
        segs = path(file) if file.startswith("M8") else segments(src / f"{file}.svg")
        assert len(segs) <= 64, name
        body += f'        .{name} => "' + " ".join(s[0] + " " + " ".join(str(round(v * 100)) for v in s[1:]) for s in segs) + '"\n'
    body += "    }\n}\n"
    (ROOT / "icon_data.blood").write_text(body)

main()
