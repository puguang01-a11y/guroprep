"""Step 2 of the SEO build: turn the exported lessons into static pages Google can index.

  dist/lessons/index.html                         all grades and subjects
  dist/lessons/grade-5/index.html                 subjects of one grade
  dist/lessons/grade-5/mathematics/index.html     every lesson of that grade and subject, by term and week
  dist/lessons/grade-5/mathematics/<slug>.html    one sample lesson plan + worksheet + answer key
  dist/sitemap.xml, dist/robots.txt

Usage (from the repository root, with dist/ served at http://localhost:8765):
  python3 tools/seo_extract.py http://localhost:8765/classroom-tools.html /tmp/seo.json
  python3 tools/seo_build.py /tmp/seo.json
"""
import html, json, os, re, shutil, sys
from collections import OrderedDict
from datetime import date
from urllib.parse import quote

SITE = 'https://guroprep.com'
DIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist')
OUT = os.path.join(DIST, 'lessons')
TODAY = date.today().isoformat()
esc = lambda s: html.escape(str(s), quote=True)

SHORT = {'Mathematics': 'Math', 'English': 'English', 'Science': 'Science', 'Filipino': 'Filipino', 'Language': 'Language', 'Reading and Literacy': 'Reading and Literacy', 'Araling Panlipunan': 'Araling Panlipunan', 'GMRC': 'GMRC', 'Values Education': 'Values Education', 'Makabansa': 'Makabansa', 'Mabisang Komunikasyon': 'Mabisang Komunikasyon', 'Pag-aaral ng Kasaysayan at Lipunang Pilipino': 'PKLP', 'Life and Career Skills': 'Life and Career Skills', 'MAPEH': 'MAPEH', 'EPP': 'EPP', 'TLE': 'TLE'}
ORDER = ['Mathematics', 'Language', 'Reading and Literacy', 'English', 'Science', 'Filipino', 'Araling Panlipunan', 'GMRC', 'Values Education', 'Makabansa', 'Mabisang Komunikasyon', 'Pag-aaral ng Kasaysayan at Lipunang Pilipino', 'Life and Career Skills', 'MAPEH', 'EPP', 'TLE']


def subj_slug(s): return s.lower().replace(' ', '-')


def slugify(s, n=70):
    s = re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
    if len(s) > n: s = s[:n].rsplit('-', 1)[0]
    return s


def week_label(x):
    w = x['w'].strip()
    if re.match(r'^\d', w): return ('Weeks ' if re.search(r'[–\-]', w) else 'Week ') + w
    return w.split(' · ')[0]


def short_title(t, n=80):
    t = t.split(' — ')[-1] if ' — ' in t and len(t.split(' — ')[-1]) > 12 else t
    t = re.sub(r'\s*\((?:e\.g\.|includes)[^)]*\)', '', t).strip().rstrip('.')
    t = t[0].upper() + t[1:] if t else t
    return t if len(t) <= n else t[:n].rsplit(' ', 1)[0] + '…'


def subj_name(x):  # name used in titles: Math / English / Science; Grade 11 uses SHS names
    return x['label'] if x['g'] == 11 else SHORT[x['subj']]


def clean(h):
    h = re.sub(r'\s*contenteditable="[^"]*"', '', h)
    return h


def items_html(items, n, ordered=True):
    tag = 'ol' if ordered else 'ul'
    return f'<{tag}>' + ''.join(f'<li>{esc(i["q"])}</li>' for i in items[:n]) + f'</{tag}>'


CSS = '''*{box-sizing:border-box}body{margin:0;font:17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#20352e;background:#f4f5ed}
header{background:#153d32;color:#fff;padding:14px 20px}header a{color:#fff;text-decoration:none}header strong{font-size:1.25rem}header span{color:#c1d7c9;font-size:.85rem;margin-left:10px}
main{max-width:820px;margin:auto;padding:18px 16px 60px}h1{font-family:Georgia,serif;font-size:clamp(1.5rem,5vw,2.2rem);line-height:1.2;margin:.3em 0}
h2{font-size:1.2rem;margin:1.6em 0 .4em;color:#153d32}a{color:#175f48}.crumbs{font-size:.88rem;color:#456154}.crumbs a{color:#456154}
.meta{color:#456154;margin:0 0 14px}.cta{display:block;text-align:center;background:#20604c;color:#fff;text-decoration:none;font-weight:700;border-radius:12px;padding:14px 16px;margin:16px 0;font-size:1.05rem}
.cta small{display:block;font-weight:400;color:#d6e8dd;font-size:.85rem}.card{background:#fff;border:1px solid #d7dfd3;border-radius:14px;padding:6px 18px 14px;margin:14px 0}
.note{color:#456154;font-size:.9rem}details{margin:10px 0}summary{cursor:pointer;font-weight:650}.list a{display:block;padding:7px 0;border-bottom:1px solid #e3e8df;text-decoration:none}
.wk{font-weight:700;margin:16px 0 4px;color:#456154}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.grid a{background:#fff;border:1px solid #d7dfd3;border-radius:12px;padding:12px;text-decoration:none;font-weight:650}
.nav{display:flex;justify-content:space-between;gap:10px;margin-top:24px;font-size:.92rem}footer{text-align:center;color:#456154;font-size:.85rem;padding:20px}'''


def page(title, desc, canon, body, crumbs, jsonld=None, og='guroprep'):
    cr = ' › '.join(f'<a href="{u}">{esc(t)}</a>' if u else esc(t) for t, u in crumbs)
    ld = f'<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>' if jsonld else ''
    return f'''<!doctype html>
<html lang="en" data-page="lesson">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{SITE}{canon}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{SITE}{canon}">
<meta property="og:type" content="article">
<meta property="og:image" content="{SITE}/og/{og}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script async src="/track.js"></script>
<script defer src="/share.js"></script>
{ld}
<style>{CSS}</style>
</head>
<body>
<header><a href="/"><strong>GuroPrep</strong></a><span>Free lesson prep for Filipino teachers</span></header>
<main>
<nav class="crumbs">{cr}</nav>
{body}
</main>
<footer>GuroPrep is free for teachers · Aligned with DepEd curriculum guides; <strong>not an official DepEd product</strong> · <a href="/lessons/">All lesson plans</a> · <a href="/about.html">About</a></footer>
</body>
</html>
'''


def tool_link(x):
    return f'/classroom-tools.html?grade={x["g"]}&amp;subject={quote(x["subj"])}&amp;comp={x["id"]}#step1'


def lesson_page(x, prev, nxt, siblings):
    sn, wl = subj_name(x), week_label(x)
    st = short_title(x['title'])
    title = f'Grade {x["g"]} {sn} Lesson Plan · Term {x["t"]} {wl}: {short_title(x["title"], 60)} | GuroPrep'
    desc = (f'Free DepEd-aligned ILAW lesson plan (DLL) for Grade {x["g"]} {x["label"]}, Term {x["t"]}, {wl}: '
            f'{short_title(x["title"], 90)}. With worksheet and answer key. Edit and download as Word or PDF.')
    secs = {k: clean(v) for k, v in x['secs'].items()}
    exit_ticket = items_html(x['X'], 3) if x['X'] else ''
    secs['A'] = re.sub(r'<div class="live"[^>]*data-live="X"[^>]*></div>', exit_ticket, secs['A'])
    ws = x['C'][:5]
    worksheet = ''
    if ws:
        key = ''.join(f'<li>{esc(i["a"])}</li>' for i in ws if i['a'])
        worksheet = (f'<section class="card"><h2>Sample worksheet questions</h2>{items_html(ws, 5)}'
                     + (f'<details><summary>Show answer key</summary><ol>{key}</ol></details>' if key else '')
                     + '<p class="note">The full worksheet has Foundation, Core and Extension levels, 10 questions each.</p></section>')
    cta = (f'<a class="cta" rel="nofollow" href="{tool_link(x)}">Open this lesson: edit and download free'
           f'<small>Word (DOCX) and PDF · No sign-up · AI can write the steps</small></a>')
    sib = ''
    others = [s for s in siblings if s['id'] != x['id']][:8]
    if others:
        sib = '<h2>Other lessons in ' + esc(f'Term {x["t"]} {wl}') + '</h2><div class="list">' + ''.join(
            f'<a href="{s["url"]}">{esc(short_title(s["title"]))}</a>' for s in others) + '</div>'
    nav = '<div class="nav">' + (f'<a href="{prev["url"]}">← Previous lesson</a>' if prev else '<span></span>') + (
        f'<a href="{nxt["url"]}">Next lesson →</a>' if nxt else '<span></span>') + '</div>'
    hub = f'/lessons/grade-{x["g"]}/{subj_slug(x["subj"])}/'
    body = f'''<h1>Grade {x["g"]} {esc(x["label"])} Lesson Plan: {esc(st)}</h1>
<p class="meta">Term {x["t"]} · {esc(wl)}{(' · ' + esc(x["strand"])) if x["strand"] else ''} · 45 minutes · ILAW format (DepEd Order No. 016, s. 2026)</p>
<p><b>Learning competency:</b> {esc(x["title"])}</p>
{cta}
<section class="card"><h2>I · Intended learning outcomes</h2>{secs["I"]}</section>
<section class="card"><h2>L · Learning experience</h2>{secs["L"]}</section>
<section class="card"><h2>A · Assessment</h2>{secs["A"]}</section>
<section class="card"><h2>W · Way forward</h2>{secs["W"]}</section>
{worksheet}
{cta}
<div data-share data-share-text="Free Grade {x['g']} {esc(x['label'])} lesson plan with worksheet and answer key. No sign-up:"></div>
<p class="note">Curriculum: {esc(x["cur"])}. This is a sample. In GuroPrep you can change the numbers, the length, the teaching approach and the language support (English + Filipino or Cebuano), then download.</p>
{sib}
<p><a href="{hub}">All Grade {x["g"]} {esc(x["label"])} lesson plans →</a></p>
{nav}'''
    ld = {'@context': 'https://schema.org', '@type': 'LearningResource', 'name': f'Grade {x["g"]} {x["label"]} lesson plan: {st}',
          'description': desc, 'educationalLevel': f'Grade {x["g"]}', 'learningResourceType': 'Lesson plan',
          'teaches': x['title'], 'inLanguage': 'en', 'isAccessibleForFree': True,
          'educationalAlignment': {'@type': 'AlignmentObject', 'alignmentType': 'teaches', 'educationalFramework': 'DepEd ' + x['cur'], 'targetName': x['title']},
          'provider': {'@type': 'Organization', 'name': 'GuroPrep', 'url': SITE}}
    crumbs = [('Lesson plans', '/lessons/'), (f'Grade {x["g"]}', f'/lessons/grade-{x["g"]}/'), (x['label'], hub), (f'Term {x["t"]} {wl}', None)]
    return page(title, desc, x['url'], body, crumbs, ld, og=f'grade-{x["g"]}-{subj_slug(x["subj"])}')


def main(src):
    data = json.load(open(src, encoding='utf-8'))
    if os.path.isdir(OUT): shutil.rmtree(OUT)
    groups = OrderedDict()
    for x in sorted(data, key=lambda x: (x['g'], ORDER.index(x['subj']), x['t'])):
        groups.setdefault((x['g'], x['subj']), []).append(x)
    urls = ['/', '/classroom-tools.html', '/remarks.html', '/grades.html', '/aral.html', '/about.html', '/lessons/']
    for (g, subj), xs in groups.items():
        base = f'/lessons/grade-{g}/{subj_slug(subj)}/'
        used = set()
        for x in xs:
            s = slugify(f'term-{x["t"]}-{week_label(x)}-{short_title(x["title"], 60)}')
            if s in used: s = s + '-' + x['id'].split('-')[-1]
            used.add(s); x['url'] = base + s + '.html'
        by_week = OrderedDict()
        for x in xs: by_week.setdefault((x['t'], week_label(x)), []).append(x)
        os.makedirs(os.path.join(DIST, base.strip('/')), exist_ok=True)
        for i, x in enumerate(xs):
            sib = by_week[(x['t'], week_label(x))]
            with open(os.path.join(DIST, x['url'].lstrip('/')), 'w', encoding='utf-8') as f:
                f.write(lesson_page(x, xs[i - 1] if i else None, xs[i + 1] if i + 1 < len(xs) else None, sib))
            urls.append(x['url'])
        label = xs[0]['label']
        body = [f'<h1>Grade {g} {esc(label)} Lesson Plans (DLL)</h1>',
                f'<p class="meta">{len(xs)} free ILAW lesson plans with worksheets and answer keys, following DepEd\'s Three-Term Budget of Work. Tap a lesson to see it, then edit and download it as Word or PDF.</p>',
                f'<a class="cta" rel="nofollow" href="/classroom-tools.html?grade={g}&amp;subject={quote(subj)}#step1">Prepare a Grade {g} {esc(label)} lesson now<small>No sign-up · Word and PDF</small></a>',
                f'<div data-share data-share-text="Free Grade {g} {esc(label)} lesson plans for every week, DepEd-aligned. No sign-up:"></div>']
        for t in (1, 2, 3):
            weeks = [(k, v) for k, v in by_week.items() if k[0] == t]
            if not weeks: continue
            body.append(f'<h2>Term {t}</h2>')
            for (tt, wl), v in weeks:
                body.append(f'<div class="wk">{esc(wl)}</div><div class="list">' + ''.join(f'<a href="{x["url"]}">{esc(short_title(x["title"]))}</a>' for x in v) + '</div>')
        with open(os.path.join(DIST, base.strip('/'), 'index.html'), 'w', encoding='utf-8') as f:
            f.write(page(f'Grade {g} {subj_name(xs[0])} Lesson Plans (DLL), Terms 1–3, Free | GuroPrep',
                         f'Free Grade {g} {label} lesson plans for every week of Terms 1–3, aligned with DepEd. ILAW format with worksheets and answer keys. Download as Word or PDF.',
                         base, '\n'.join(body), [('Lesson plans', '/lessons/'), (f'Grade {g}', f'/lessons/grade-{g}/'), (label, None)], og=f'grade-{g}-{subj_slug(subj)}'))
        urls.append(base)
    grades = sorted({g for g, _ in groups})
    for g in grades:
        subs = [(s, groups[(g, s)]) for s in ORDER if (g, s) in groups]
        body = f'<h1>Grade {g} Lesson Plans (DLL)</h1><p class="meta">Free DepEd-aligned ILAW lesson plans with worksheets and answer keys.</p><div class="grid">' + ''.join(
            f'<a href="/lessons/grade-{g}/{subj_slug(s)}/">{esc(xs[0]["label"])}<br><span class="note">{len(xs)} lessons</span></a>' for s, xs in subs) + '</div>'
        with open(os.path.join(OUT, f'grade-{g}', 'index.html'), 'w', encoding='utf-8') as f:
            f.write(page(f'Grade {g} Lesson Plans (DLL): ' + ', '.join(subj_name(xs[0]) for _, xs in subs) + ' | GuroPrep',
                         f'Free Grade {g} lesson plans aligned with DepEd: ' + ', '.join(xs[0]['label'] for _, xs in subs) + '. ILAW format with worksheets and answer keys.',
                         f'/lessons/grade-{g}/', body, [('Lesson plans', '/lessons/'), (f'Grade {g}', None)]))
        urls.append(f'/lessons/grade-{g}/')
    body = ['<h1>Free DepEd Lesson Plans (DLL) for Grades 1–11</h1>',
            f'<p class="meta">{len(data)} ILAW lesson plans with worksheets and answer keys for Mathematics, English, Science, Filipino, and Grade 1 Language and Reading and Literacy. Free for teachers, no sign-up.</p>', '<div data-share></div>']
    for g in grades:
        body.append(f'<h2><a href="/lessons/grade-{g}/">Grade {g}</a></h2><div class="grid">' + ''.join(
            f'<a href="/lessons/grade-{g}/{subj_slug(s)}/">{esc(groups[(g, s)][0]["label"])}</a>' for s in ORDER if (g, s) in groups) + '</div>')
    with open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(page('Free DepEd Lesson Plans (DLL) for Grades 1–11 · Math, English, Science, Filipino | GuroPrep',
                     'Free ILAW lesson plans aligned with DepEd for Grades 1–11 Mathematics, English and Science, Grades 2–10 Filipino, Grades 4–10 Araling Panlipunan, Grades 1–6 GMRC, Grades 7–10 Values Education, Grades 1–3 Makabansa, Grades 4–10 MAPEH, Grades 4–5 EPP, Grades 6–8 TLE, Grade 11 Mabisang Komunikasyon, Life and Career Skills and Pag-aaral ng Kasaysayan at Lipunang Pilipino, and Grade 1 Language and Reading and Literacy, with worksheets and answer keys. Download as Word or PDF. No sign-up.',
                     '/lessons/', '\n'.join(body), [('Lesson plans', None)]))
    with open(os.path.join(DIST, 'sitemap.xml'), 'w', encoding='utf-8') as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
        for u in urls: f.write(f'<url><loc>{SITE}{u}</loc><lastmod>{TODAY}</lastmod></url>\n')
        f.write('</urlset>\n')
    with open(os.path.join(DIST, 'robots.txt'), 'w') as f:
        f.write(f'User-agent: *\nAllow: /\nDisallow: /admin.html\nDisallow: /api/\n# Deep links that open a lesson in the tool are not pages to index; the pages to index are under /lessons/\nDisallow: /classroom-tools.html?\n\nSitemap: {SITE}/sitemap.xml\n')
    print(len(urls), 'URLs in sitemap')


if __name__ == '__main__':
    main(sys.argv[1])
