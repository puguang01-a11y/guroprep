/* GuroPrep offline helper (service worker).
   Rule: with internet, teachers ALWAYS get the newest files from the server. The copy saved on the device is used only
   when the server cannot be reached. So a new version of the site never has to wait for this file.
   - The list of files to save is read from the pages themselves (src="..." and href="..."), so a new script added to a page is
     saved too, with no list to update here. Files that a script loads by itself go in EXTRA.
   - A copy is saved all together or not at all, so the saved page and its scripts always belong to the same version.
   - Never touched: /api/ (AI, statistics, forms), admin.html and the lesson pages for Google.
   Emergency switch: set OFF = true and deploy. Every device then deletes its copy and this helper removes itself. */
'use strict';
const OFF = false;
const CACHE = 'guroprep-offline-v1';
const PAGES = ['/classroom-tools.html', '/index.html', '/remarks.html', '/grades.html', '/aral.html', '/offline.html'];
const EXTRA = ['/feedback.js', '/job-card.js', '/office-export.js', '/manifest.json', '/vendor/fonts/gp-sans-regular.ttf', '/vendor/fonts/gp-sans-bold.ttf', '/vendor/fonts/gp-sans-italic.ttf']
  /* item banks, one file per grade (bank-loader.js); tools/bank-split.js checks that this list is complete */
  .concat('fil-1 fil-2 fil-3 fil-4 fil-5 fil-6 fil-7 fil-8 fil-9 fil-10 fil-11 mapeh-4 mapeh-5 mapeh-6 mapeh-7 mapeh-8 mapeh-9 mapeh-10 tle-6 tle-7 tle-8 lx-1 lx-2 lx-3 lx-4 lx-5 lx-6 lx-7 lx-8 lx-9 lx-10'.split(' ').map(f => '/banks/' + f + '.js'));
const DAY = 864e5, WAIT = 12000;
const savedClients = new Set();          /* pages opened from the saved copy: their scripts come from the copy too */

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('guroprep-') && (OFF || k !== CACHE)) await caches.delete(k);
  if (OFF) { await self.registration.unregister(); return; }
  await self.clients.claim();
})()));

const pathOf = u => { const p = new URL(u, self.location.origin).pathname; return p === '/' ? '/index.html' : p; };
const skip = p => p.startsWith('/api/') || p === '/admin.html' || p === '/sw.js' || p.startsWith('/lessons/') || p.startsWith('/og/');
const stamp = r => r ? (r.headers.get('etag') || r.headers.get('last-modified') || '') : '';
const good = r => r && r.ok && r.type === 'basic' && !r.redirected;

/* ---------- saving the copy ---------- */
let saving = null;
const saveAll = () => saving || (saving = save().finally(() => { saving = null; }));
async function get(p) { const r = await fetch(p, {cache: 'no-cache', credentials: 'same-origin'}); if (!good(r)) throw new Error(p + ' ' + r.status); return r; }
async function save() {
  const got = new Map();
  for (const p of PAGES) {
    const r = await get(p), html = await r.clone().text(); got.set(p, r);
    const re = /<(?:script|link|img)\b[^>]*?\b(?:src|href)="([^"#?]+)[^"]*"/g; let m;
    while ((m = re.exec(html))) {
      if (m[1].includes('${')) continue;
      const u = new URL(m[1], self.location.origin + p); if (u.origin !== self.location.origin) continue;
      const q = pathOf(u.href); if (skip(q) || !/\.(js|css|svg|png|json|ttf|woff2?)$/.test(q) || got.has(q)) continue;
      got.set(q, null);
    }
  }
  EXTRA.forEach(p => { if (!got.has(p)) got.set(p, null); });
  const todo = [...got].filter(x => !x[1]).map(x => x[0]);
  await Promise.all(Array.from({length: 4}, async () => { while (todo.length) { const p = todo.shift(); got.set(p, await get(p)); } }));
  const c = await caches.open(CACHE);
  for (const [p, r] of got) await c.put(p, r);
  for (const k of await c.keys()) { const p = new URL(k.url).pathname; if (!got.has(p) && p !== '/__saved') await c.delete(k); }
  await c.put('/__saved', new Response(String(Date.now())));
  return got.size;
}
const copy = async p => (await caches.open(CACHE)).match(p);
const savedAt = async () => { const r = await copy('/__saved'); return r ? +(await r.text()) : 0; };

self.addEventListener('message', e => {
  const port = e.ports[0], say = o => { if (port) port.postMessage(o); };
  if (!e.data || e.data.type !== 'save') return;
  e.waitUntil((async () => {
    const at = await savedAt();
    if (at && !e.data.force && Date.now() - at < DAY) return say({ready: true});
    if (!at && e.data.onlyRefresh) return say({ready: false, waiting: true});
    try { await saveAll(); say({ready: true, fresh: !at}); } catch (x) { say({ready: !!at}); }
  })());
});

/* ---------- answering the page ---------- */
self.addEventListener('fetch', e => {
  const q = e.request; if (OFF || q.method !== 'GET') return;
  const u = new URL(q.url); if (u.origin !== self.location.origin) return;
  const nav = q.mode === 'navigate';
  if (skip(u.pathname) && !(nav && u.pathname.startsWith('/lessons/'))) return;
  e.respondWith(nav ? page(e, q, pathOf(q.url)) : file(e, q, u.pathname));
});
async function page(e, q, p) {
  const saved = await copy(p);
  try {
    const net = fetch(q);
    /* A saved page does not wait forever on a very weak signal. */
    const r = saved ? await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('slow')), WAIT))]) : await net;
    if (r.status >= 500 && saved) throw new Error('server');
    if (saved && good(r) && stamp(r) && stamp(r) !== stamp(saved)) e.waitUntil(saveAll().catch(() => {}));   /* new version online: renew the copy */
    return r;
  } catch (x) {
    if (saved) { if (savedClients.size > 50) savedClients.clear(); savedClients.add(e.resultingClientId); return saved; }
    return (await copy('/offline.html')) || Response.error();
  }
}
async function file(e, q, p) {
  if (savedClients.has(e.clientId)) { const c = await copy(p); if (c) return c; }
  try { const r = await fetch(q); if (r.status >= 500) { const c = await copy(p); if (c) return c; } return r; }
  catch (x) { const c = await copy(p); if (c) return c; throw x; }
}
