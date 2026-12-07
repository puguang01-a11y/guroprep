#!/usr/bin/env python3
"""Builds the small font GuroPrep embeds in its PDFs (dist/vendor/fonts/).

PDFs used jsPDF's built-in Helvetica, which only has Latin-1 letters, so Greek letters (mu, sigma, Omega),
logic signs, arrows and the peso sign were dropped or spelled out. This script subsets Liberation Sans 2
(same letter widths as Helvetica, so layouts do not move) to the characters GuroPrep needs and renames it
"GuroPrep Sans", because "Liberation" and "Arimo" are Reserved Font Names under the SIL Open Font License.

Usage (repository root, needs fonttools and the Liberation Sans 2 TTF files):
  python3 tools/build-pdf-font.py [folder with LiberationSans-*.ttf]
It writes gp-sans-{regular,bold,italic}.ttf and OFL.txt to dist/vendor/fonts/, and the list of
characters the font covers into dist/pdf-font.js (the line starting with "const COVER=").
"""
import os, re, sys, json
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC = sys.argv[1] if len(sys.argv) > 1 else '/usr/share/fonts/truetype/liberation'
OUT = os.path.join(ROOT, 'dist', 'vendor', 'fonts')
RANGES = [(0x20, 0x7E), (0xA0, 0x24F), (0x2B0, 0x2FF), (0x300, 0x36F), (0x370, 0x3FF), (0x1D2C, 0x1D6A),
          (0x2000, 0x206F), (0x2070, 0x209F), (0x20A0, 0x20CF), (0x2100, 0x214F), (0x2150, 0x218F),
          (0x2190, 0x21FF), (0x2200, 0x22FF), (0x25A0, 0x25FF), (0x2600, 0x26FF)]
STYLES = {'regular': 'Regular', 'bold': 'Bold', 'italic': 'Italic'}
NAME = 'GuroPrep Sans'

os.makedirs(OUT, exist_ok=True)
cover = None
for key, style in STYLES.items():
    src = os.path.join(SRC, f'LiberationSans-{style}.ttf')
    font = TTFont(src)
    have = font.getBestCmap()
    cps = [c for a, b in RANGES for c in range(a, b + 1) if c in have]
    opts = subset.Options()
    opts.layout_features = ['kern']
    opts.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    opts.hinting = False
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=cps)
    sub.subset(font)
    full = f'{NAME} {style}' if style != 'Regular' else NAME
    ps = f'GuroPrepSans-{style}'
    for rec in font['name'].names:
        nid = rec.nameID
        if nid == 1: rec.string = NAME
        elif nid == 3: rec.string = f'GuroPrep: {ps}'
        elif nid == 4: rec.string = full
        elif nid == 6: rec.string = ps
        elif nid in (16, 17, 21, 22): rec.string = ''
        elif nid == 0: rec.string = str(rec.toUnicode()) + ' Modified (subset and renamed) for GuroPrep PDFs.'
    font['name'].names = [r for r in font['name'].names if r.nameID not in (16, 17, 21, 22)]
    # jsPDF does no mark positioning: a combining mark (x + U+0304 for x-bar) is drawn centred on the gap
    # after the letter. Move each combining mark left so it sits over a typical lowercase letter instead.
    cmap, glyf, hmtx = font.getBestCmap(), font['glyf'], font['hmtx']
    for cp, gname in cmap.items():
        if 0x300 <= cp <= 0x36F:
            g = glyf[gname]
            if g.isComposite() or not g.numberOfContours or g.numberOfContours < 0:
                continue
            dx = round(-560 - (g.xMin + g.xMax) / 2)
            g.coordinates.translate((dx, 0)); g.recalcBounds(glyf)
            hmtx[gname] = (0, g.xMin)
    path = os.path.join(OUT, f'gp-sans-{key}.ttf')
    font.save(path)
    c = set(font.getBestCmap())
    cover = c if cover is None else cover & c
    print(path, os.path.getsize(path), 'bytes,', len(c), 'characters')

lic = '/usr/share/doc/fonts-liberation/copyright'
with open(os.path.join(OUT, 'OFL.txt'), 'w') as f:
    f.write('GuroPrep Sans (gp-sans-*.ttf) is a subset of Liberation Sans 2, renamed because "Liberation" and "Arimo"\n'
            'are Reserved Font Names. It is licensed under the SIL Open Font License, Version 1.1.\n\n')
    if os.path.exists(lic):
        f.write(open(lic).read())

extra = ''.join(chr(c) for c in sorted(cover) if c > 0xFF)
js = os.path.join(ROOT, 'dist', 'pdf-font.js')
s = open(js, encoding='utf-8').read()
s, n = re.subn(r'^const COVER=.*$', 'const COVER=' + json.dumps(extra, ensure_ascii=False) + ';', s, count=1, flags=re.M)
assert n == 1, 'COVER line not found in dist/pdf-font.js'
open(js, 'w', encoding='utf-8').write(s)
print('dist/pdf-font.js: COVER has', len(extra), 'characters above Latin-1')
