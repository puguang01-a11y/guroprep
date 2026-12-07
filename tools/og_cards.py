"""Make the share-preview pictures (1200 x 630) that Facebook, Messenger and Viber show for GuroPrep links.

  dist/og/guroprep.jpg            home page, Classroom tools, /lessons/ and grade pages
  dist/og/grade-5-mathematics.jpg one per grade and subject (hub page and all its lesson pages)

Usage (from the repository root): python3 tools/og_cards.py /tmp/seo.json
Needs Chrome and Playwright, like tools/seo_extract.py.
"""
import html, json, os, sys
from collections import Counter
from playwright.sync_api import sync_playwright

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist', 'og')
esc = html.escape

CARD = '''<!doctype html><html><head><meta charset="utf-8"><style>
*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;font-family:"Segoe UI",Roboto,Arial,sans-serif;background:#153d32;color:#fff;position:relative;overflow:hidden}}
.band{{position:absolute;right:-140px;top:-140px;width:560px;height:560px;border-radius:50%;background:#20604c}}
.band2{{position:absolute;right:120px;bottom:-220px;width:380px;height:380px;border-radius:50%;background:#1c5141}}
.wrap{{position:absolute;left:80px;top:70px;right:80px;bottom:60px;display:flex;flex-direction:column}}
.brand{{font-size:34px;font-weight:800;letter-spacing:.5px}}.brand span{{color:#9fd3b6}}.brand em{{font-style:normal;font-weight:600;color:#9fd3b6;font-size:28px;margin-left:8px}}
.big{{font-family:Georgia,serif;font-size:{size}px;line-height:1.05;margin-top:48px;font-weight:700}}
.sub{{font-size:34px;color:#d6e8dd;margin-top:22px}}
.chips{{display:flex;gap:14px;margin-top:auto;flex-wrap:wrap}}.chip{{background:#fff;color:#153d32;border-radius:999px;padding:12px 24px;font-size:26px;font-weight:700}}
.free{{position:absolute;right:80px;top:66px;background:#f2c14e;color:#153d32;font-weight:800;font-size:30px;padding:10px 26px;border-radius:12px}}
.url{{position:absolute;right:80px;bottom:62px;font-size:28px;font-weight:700;color:#9fd3b6}}
</style></head><body><div class="band"></div><div class="band2"></div>
<div class="free">FREE · No sign-up</div>
<div class="wrap"><div class="brand">Guro<span>Prep</span> <em>· guroprep.com</em></div>
<div class="big">{big}</div><div class="sub">{sub}</div>
<div class="chips"><div class="chip">ILAW lesson plans</div><div class="chip">Worksheets</div><div class="chip">Answer keys</div><div class="chip">Word &amp; PDF</div></div></div></body></html>'''


def main(src):
    data = json.load(open(src, encoding='utf-8'))
    counts = Counter((x['g'], x['subj'], x['label']) for x in data)
    cards = [('guroprep', 'Your next lesson plan in 1 minute', 'For Filipino teachers · Grades 1–11 · Aligned with DepEd', 74)]
    for (g, subj, label), n in sorted(counts.items(), key=lambda k: (k[0][0], k[0][1])):
        name = label if g == 11 else {'Mathematics': 'Math'}.get(subj, subj)
        cards.append((f'grade-{g}-{subj.lower().replace(" ", "-")}', f'Grade {g} {name}', f'{n} lesson plans (DLL) for Terms 1–3 · DepEd-aligned', 96 if len(name) < 14 else 80))
    os.makedirs(OUT, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = b.new_page(viewport={'width': 1200, 'height': 630})
        for fname, big, sub, size in cards:
            pg.set_content(CARD.format(big=esc(big), sub=esc(sub), size=size))
            pg.screenshot(path=os.path.join(OUT, fname + '.jpg'), type='jpeg', quality=82)
        b.close()
    print(len(cards), 'cards in dist/og/')


if __name__ == '__main__':
    main(sys.argv[1])
