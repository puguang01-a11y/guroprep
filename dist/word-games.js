/* GuroPrep Word games (Classroom tools): word search and crossword from the lesson's own words.
   Words come from (1) GuroPrep's ready items that have a one-word answer (the question becomes the clue),
   (2) the teacher's own list, or (3) the AI (/api/ai/words, one AI draft). The puzzles are made in the browser, no server.
   Own code, no outside puzzle library. Downloads: PDF (puzzle, then answer key on its own page) and Word (editable).
   Saved on this device only (localStorage key gpWords.v1). */
(() => {
  const KEY = 'gpWords.v1', MAXW = 20, MAXL = 15;
  const $w = s => document.querySelector(s);
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  let st = {text: {}, level: '', game: null}, view = 'ws', busy = false, note = '';
  function readStore() { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o === 'object') { if (o.text && typeof o.text === 'object') st.text = o.text; if (typeof o.level === 'string') st.level = o.level; if (o.game && o.game.ws) st.game = o.game; } } catch (e) {} }
  function persist() { try { const k = Object.keys(st.text); if (k.length > 30) k.slice(0, k.length - 30).forEach(x => delete st.text[x]); localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  const gst = () => `${S.grade}|${S.subject}|${S.term}`;
  const newSeed = () => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
  function rand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  /* Letters for the grid: capitals, Ñ kept, other accents, spaces and hyphens removed. */
  const letters = w => String(w).toUpperCase().normalize('NFC').replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[^A-Z\u0001]/g, '').replace(/\u0001/g, 'Ñ');
  const listNow = () => { try { return listFor(S); } catch (e) { return []; } };
  const filNow = () => { const c = listNow()[0]; return !!(c && typeof isFil === 'function' && isFil({comp: c})); };

  /* ---------- words from the ready items ---------- */
  const SKIP_ANS = /^(yes|no|true|false|tama|mali|oo|hindi|agree|disagree|always|never|none|both|more|less|same|equal)$/i;
  /* Clues that only make sense beside a text, a picture, choices or another item are left out. */
  const SKIP_CLUE = /\b(text|story|passage|poem|paragraph|sentence|kuwento|teksto|tula|alamat|pangungusap|talata|activity|drawing|picture|larawan|table|graph|above|below|these|following|underlined|sumusunod|which|alin|aling|letter|letra|word|salita|rhyme|syllable|pantig|spell|baybay|prefix|suffix)\b/i;
  const bankCache = {};
  function bankOf(c) {
    if (bankCache[c.id]) return bankCache[c.id];
    const m = new Map();
    if (c.sk && SK[c.sk]) for (const lv of ['F', 'C', 'E']) {
      let its = []; try { its = makeItems(c, lv, 30, 7); } catch (e) {}
      for (const it of its) {
        if (it.p && (it.p.pid || it.p.fig || it.p.hands)) continue;
        let q = '', a = ''; try { q = itemText(c, it); a = String((itemAns(c, it) || {}).a || ''); } catch (e) { continue; }
        a = a.trim().replace(/^\([a-d]\)\s*/, '').replace(/\.$/, '');
        q = q.replace(/\s*\(a\)[\s\S]*$/, '').replace(/\s+/g, ' ').trim();
        if (!/^[A-Za-zÑñÀ-ÿ]{4,15}$/.test(a) || SKIP_ANS.test(a) || SKIP_CLUE.test(q) || !/_{2,}|\?/.test(q) || q.length < 12 || q.length > 140 || letters(q).includes(letters(a))) continue;
        if (!m.has(letters(a))) m.set(letters(a), {w: a, c: q});
      }
    }
    return bankCache[c.id] = [...m.values()];
  }
  function bank(list) { const m = new Map(); list.forEach(c => bankOf(c).forEach(x => { const k = letters(x.w); if (!m.has(k)) m.set(k, x); })); return [...m.values()]; }
  function sources() {
    const list = listNow(), cur = list.find(c => c.id === S.compId), out = [];
    if (cur) out.push({k: 'lesson', label: 'This lesson', words: bank([cur])});
    const w = (+S.term === termNow(new Date())) ? weekNow(S.term, new Date()) : null;
    if (w != null && list.some(c => wkRange(c.w))) out.push({k: 'upto', label: `Weeks 1 to ${w}`, words: bank(list.filter(c => { const r = wkRange(c.w); return r && r[0] <= w; }))});
    out.push({k: 'term', label: `All of Term ${S.term}`, words: bank(list)});
    return out;
  }

  /* ---------- the teacher's list: one "word = clue" per line ---------- */
  const toText = a => a.map(x => x.c ? `${x.w} = ${x.c}` : x.w).join('\n');
  function parse(text) {
    const out = [], seen = new Set(), bad = [];
    String(text || '').split('\n').forEach(line => {
      if (!line.trim()) return;
      const i = line.search(/[=:\t]|\s[-–—]\s/);
      const parts = i < 0 ? line.split(',') : [line.slice(0, i)], c = i < 0 ? '' : line.slice(i).replace(/^\s*[=:\t–—-]\s*/, '').trim().slice(0, 200);
      parts.forEach(p => { const w = p.replace(/^\s*\d+[.)]\s*/, '').trim(); if (!w) return; const L = letters(w); if (L.length < 3 || L.length > MAXL) { bad.push(w); return; } if (seen.has(L)) return; seen.add(L); out.push({w, L, c}); });
    });
    return {list: out.slice(0, MAXW), bad, over: Math.max(0, out.length - MAXW)};
  }

  /* ---------- word search ---------- */
  const DIRS = {easy: [[0, 1], [1, 0]], medium: [[0, 1], [1, 0], [1, 1], [-1, 1]], hard: [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]]};
  const ALL8 = DIRS.hard;
  /* Rude words that random letters must not spell (English and Filipino), in any direction. */
  const RUDE = ['FUCK', 'SHIT', 'CUNT', 'DICK', 'COCK', 'TITS', 'SLUT', 'RAPE', 'NIGG', 'PISS', 'SEX', 'ASS', 'FAG', 'PUTA', 'GAGO', 'GAGA', 'TITI', 'PUKI', 'PEKPEK', 'KANTOT', 'JAKOL', 'TARANTADO', 'BOBO', 'TANGA', 'ULOL', 'TAE'];
  function hits(g, L) { const n = g.length, out = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (g[r][c] === L[0]) for (const [dr, dc] of ALL8) { const er = r + dr * (L.length - 1), ec = c + dc * (L.length - 1); if (er < 0 || ec < 0 || er >= n || ec >= n) continue; let k = 1; while (k < L.length && g[r + dr * k][c + dc * k] === L[k]) k++; if (k === L.length) out.push([r, c, dr, dc]); } return out; }
  const isPal = L => L === [...L].reverse().join('');
  function wordSearch(words, level, seed) {
    /* a word hidden inside another word would be found twice, so the shorter one is left out */
    const rev = s => [...s].reverse().join('');
    const use = words.filter(a => !words.some(b => b !== a && b.L !== a.L && (b.L.includes(a.L) || b.L.includes(rev(a.L))))), out = words.filter(a => !use.includes(a)).map(a => a.w);
    const longest = Math.max(...use.map(x => x.L.length)), area = use.reduce((a, x) => a + x.L.length, 0), dirs = DIRS[level] || DIRS.easy;
    let n = Math.max(8, longest + (level === 'easy' ? 0 : 1), Math.ceil(Math.sqrt(area * 1.9)));
    const r = rand(seed), abc = [...'AAAABCDEEEEFGHIIIIJKLLMMNNNOOOPQRRSSTTUUVWXYZ'].concat(use.some(x => x.L.includes('Ñ')) ? ['Ñ'] : []);
    for (let tries = 0; tries < 160; tries++) {
      if (tries && tries % 40 === 0) n++;
      const g = Array.from({length: n}, () => Array(n).fill('')), pos = [];
      const ok = shuffle(use, r).sort((a, b) => b.L.length - a.L.length).every(x => {
        for (let t = 0; t < 250; t++) {
          const [dr, dc] = dirs[Math.floor(r() * dirs.length)], len = x.L.length - 1, sr = Math.floor(r() * n), sc = Math.floor(r() * n), er = sr + dr * len, ec = sc + dc * len;
          if (er < 0 || ec < 0 || er >= n || ec >= n) continue;
          if (![...x.L].every((ch, k) => { const v = g[sr + dr * k][sc + dc * k]; return !v || v === ch; })) continue;
          [...x.L].forEach((ch, k) => g[sr + dr * k][sc + dc * k] = ch); pos.push([sr, sc, er, ec]); return true;
        }
        return false;
      });
      if (!ok) continue;
      const own = RUDE.map(b => hits(g, b).length);
      for (let f = 0; f < 25; f++) {
        const full = g.map(row => row.map(ch => ch || abc[Math.floor(r() * abc.length)]));
        if (use.some(x => hits(full, x.L).length !== (isPal(x.L) ? 2 : 1))) continue;
        if (RUDE.some((b, i) => hits(full, b).length > own[i])) continue;   /* ones inside a lesson word (for example "class") stay */
        return {n, g: full.map(row => row.join('')), pos, words: use.map(x => x.w).sort((a, b) => a.localeCompare(b)), out};
      }
    }
    return null;
  }

  /* ---------- crossword ---------- */
  function crossword(words, seed) {
    const r = rand(seed); let best = null;
    for (let t = 0; t < 60; t++) {
      const order = shuffle(words, r).sort((a, b) => b.L.length - a.L.length + (r() - .5) * 4), cells = new Map(), key = (y, x) => y * 1000 + x, at = (y, x) => { const v = cells.get(key(y, x)); return v && v.ch; };
      const put = []; let b = [0, 0, 0, 0];
      const fit = (L, y, x, dn) => {                     /* -1 = does not fit, else number of crossings */
        const dy = dn ? 1 : 0, dx = dn ? 0 : 1; let cross = 0;
        if (at(y - dy, x - dx) || at(y + dy * L.length, x + dx * L.length)) return -1;
        for (let k = 0; k < L.length; k++) { const cy = y + dy * k, cx = x + dx * k, v = cells.get(key(cy, cx)); if (v) { if (v.ch !== L[k] || v[dn ? 'd' : 'a']) return -1; cross++; } else if (at(cy + dx, cx + dy) || at(cy - dx, cx - dy)) return -1; }
        return cross;
      };
      const box = (L, y, x, dn) => [Math.min(b[0], y), Math.min(b[1], x), Math.max(b[2], y + (dn ? L.length - 1 : 0)), Math.max(b[3], x + (dn ? 0 : L.length - 1))];
      const place = (w, y, x, dn) => { b = put.length ? box(w.L, y, x, dn) : [y, x, y + (dn ? w.L.length - 1 : 0), x + (dn ? 0 : w.L.length - 1)]; [...w.L].forEach((ch, k) => { const kk = key(y + (dn ? k : 0), x + (dn ? 0 : k)), v = cells.get(kk) || {ch}; v[dn ? 'd' : 'a'] = 1; cells.set(kk, v); }); put.push({w: w.w, L: w.L, c: w.c, y, x, dn}); };
      place(order[0], 300, 300, false);
      let left = order.slice(1);
      for (let pass = 0; pass < 3 && left.length; pass++) left = left.filter(w => {
        let top = null;
        for (const p of put) for (let i = 0; i < p.L.length; i++) for (let j = 0; j < w.L.length; j++) if (p.L[i] === w.L[j]) {
          const dn = !p.dn, y = p.dn ? p.y + i : p.y - j, x = p.dn ? p.x - j : p.x + i, c = fit(w.L, y, x, dn); if (c < 1) continue;
          const q = box(w.L, y, x, dn), H = q[2] - q[0] + 1, W = q[3] - q[1] + 1; if (W > 20 || H > 22) continue;
          const sc = c * 12 - H * W * .12 - Math.abs(H - W) * .5 + r(); if (!top || sc > top.sc) top = {sc, y, x, dn};
        }
        if (!top) return true; place(w, top.y, top.x, top.dn); return false;
      });
      const H = b[2] - b[0] + 1, W = b[3] - b[1] + 1, score = put.length * 1000 - H * W;
      if (!best || score > best.score) best = {score, put, b, H, W, left: left.map(x => x.w)};
    }
    const {put, b, H, W, left} = best; put.forEach(p => { p.y -= b[0]; p.x -= b[1]; });
    const g = Array.from({length: H}, () => Array(W).fill(null)); put.forEach(p => [...p.L].forEach((ch, k) => g[p.y + (p.dn ? k : 0)][p.x + (p.dn ? 0 : k)] = ch));
    const num = {}; let n = 0; const starts = new Set(put.map(p => p.y + ',' + p.x));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (starts.has(y + ',' + x)) num[y + ',' + x] = ++n;
    const clue = p => ({n: num[p.y + ',' + p.x], c: p.c, w: p.w, len: p.L.length});
    return {H, W, g, num, across: put.filter(p => !p.dn).map(clue).sort((a, c) => a.n - c.n), down: put.filter(p => p.dn).map(clue).sort((a, c) => a.n - c.n), left};
  }

  /* ---------- making ---------- */
  const levelNow = () => DIRS[st.level] ? st.level : +S.grade <= 3 ? 'easy' : +S.grade <= 6 ? 'medium' : 'hard';
  function make() {
    const P0 = parse(st.text[gst()]), msg = [];
    if (P0.list.length < 4) { note = 'Add at least 4 words of 3 to 15 letters, then press Make.'; render(); return; }
    const withClue = P0.list.filter(x => x.c), seed = newSeed();
    const ws = wordSearch(P0.list, levelNow(), seed), cw = withClue.length >= 4 ? crossword(withClue, seed) : null;
    if (!ws) { note = 'The word search could not be made with these words. Remove one or two long words and try again.'; render(); return; }
    if (P0.bad.length) msg.push(`Left out (use 3 to ${MAXL} letters): ${P0.bad.join(', ')}.`);
    if (P0.over) msg.push(`Only the first ${MAXW} words are used.`);
    if (ws.out.length) msg.push(`Not in the word search because they are inside another word: ${ws.out.join(', ')}.`);
    if (!cw) msg.push('No crossword yet: it needs at least 4 words with clues (word = clue).');
    else { if (cw.left.length) msg.push(`Not in the crossword because no letter crosses: ${cw.left.join(', ')}.`); if (withClue.length < P0.list.length) msg.push('Words without a clue are only in the word search.'); }
    const c = listNow().find(z => z.id === S.compId);
    st.game = {k: gst(), g: S.grade, subj: S.subject, t: +S.term, fl: filNow(), lv: levelNow(), lesson: c && st.src === 'lesson' ? shortTitle(c.title) : '', ws, cw};
    if (view === 'cw' && !cw) view = 'ws';
    note = msg.join(' '); persist(); render();
    window.gpTrack && gpTrack('game_made', {grade: S.grade, subject: S.subject});
    const o = $w('#wgOut'); if (o) o.scrollIntoView({behavior: 'smooth', block: 'start'});
  }
  async function askAI() {
    const list = listNow(), c = list.find(z => z.id === S.compId); if (!c || busy) return;
    busy = true; note = 'The AI is choosing words and writing clues… about 10 seconds.'; render();
    try {
      const r = await fetch('/api/ai/words', {method: 'POST', headers: aiHeaders({'Content-Type': 'application/json'}), body: JSON.stringify({grade: S.grade, subject: subjLabel(S.subject, S.grade), competency: shortTitle(c.title), lang: filNow() ? 'fil' : 'en'})});
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'The AI could not be reached. Use ready words or type your own.');
      st.text[gst()] = toText(j.words.map(x => ({w: x.word, c: x.clue}))); st.src = 'lesson'; persist();
      note = `${j.words.length} words from the AI. Check every word and clue, edit if needed, then press Make.`;
    } catch (e) { note = /fetch|network/i.test(e.message) ? 'The AI could not be reached. Use ready words or type your own.' : e.message; }
    busy = false; render();
  }

  /* ---------- screen ---------- */
  const words = fl => fl ? {ws: 'Hanap-Salita', cw: 'Krosword', name: 'Pangalan', sec: 'Baitang at Pangkat', date: 'Petsa', key: 'Susi sa Pagwawasto', term: 'Termino', in: 'sa', a: 'Pahalang', d: 'Pababa', cwd: 'Panuto: Basahin ang bawat pahiwatig. Isulat ang sagot sa mga kahon.', wsd: {easy: 'Panuto: Hanapin at bilugan ang mga salita. Ang mga ito ay pahalang (→) o pababa (↓).', medium: 'Panuto: Hanapin at bilugan ang mga salita. Ang mga ito ay pahalang, pababa o pahilis.', hard: 'Panuto: Hanapin at bilugan ang mga salita. Maaaring nasa anumang direksiyon ang mga ito, pati pabaligtad.'}}
    : {ws: 'Word Search', cw: 'Crossword', name: 'Name', sec: 'Grade & Section', date: 'Date', key: 'Answer Key', term: 'Term', in: 'in', a: 'Across', d: 'Down', cwd: 'Directions: Read each clue. Write the answer in the boxes.', wsd: {easy: 'Directions: Find and circle the words. They go across (→) or down (↓).', medium: 'Directions: Find and circle the words. They go across, down or diagonally.', hard: 'Directions: Find and circle the words. They can go in any direction, even backwards.'}};
  const titleOf = (G, W, k) => `${W[k]} ${W.in} ${subjLabel(G.subj, G.g)} ${G.g}`;
  const clueText = c => `${c.n}. ${c.c} (${c.len})`;
  function wsSvg(ws, key) {
    const s = 24, n = ws.n; let h = '';
    if (key) h += ws.pos.map(([a, b, c, d]) => `<line x1="${b * s + 12}" y1="${a * s + 12}" x2="${d * s + 12}" y2="${c * s + 12}" stroke="#ffd98a" stroke-width="17" stroke-linecap="round"/>`).join('');
    ws.g.forEach((row, y) => [...row].forEach((ch, x) => h += `<text x="${x * s + 12}" y="${y * s + 17.5}" text-anchor="middle" font-size="16" font-family="Arial,sans-serif">${ch}</text>`));
    return `<svg viewBox="-2 -2 ${n * s + 4} ${n * s + 4}" style="width:100%;max-width:${n * 30}px" role="img" aria-label="Word search grid"><rect x="0" y="0" width="${n * s}" height="${n * s}" fill="#fff" stroke="#444"/>${h}</svg>`;
  }
  function cwSvg(cw, key) {
    const s = 28; let h = '';
    cw.g.forEach((row, y) => row.forEach((ch, x) => { if (!ch) return; const n = cw.num[y + ',' + x]; h += `<rect x="${x * s}" y="${y * s}" width="${s}" height="${s}" fill="#fff" stroke="#222"/>` + (n ? `<text x="${x * s + 2.5}" y="${y * s + 9}" font-size="8" font-family="Arial,sans-serif">${n}</text>` : '') + (key ? `<text x="${x * s + s / 2}" y="${y * s + 22}" text-anchor="middle" font-size="15" font-family="Arial,sans-serif">${ch}</text>` : ''); }));
    return `<svg viewBox="-1 -1 ${cw.W * s + 2} ${cw.H * s + 2}" style="width:100%;max-width:${cw.W * 32}px" role="img" aria-label="Crossword grid">${h}</svg>`;
  }
  const clueHtml = (cw, W, key) => ['across', 'down'].map((k, i) => cw[k].length ? `<h4>${E(i ? W.d : W.a)}</h4>` + cw[k].map(c => `<p style="margin:3px 0">${key ? `${c.n}. <b>${E(c.w)}</b>` : E(clueText(c))}</p>`).join('') : '').join('');
  function render() {
    const box = $w('#wgBody'); if (!box) return;
    const list = listNow(), cur = list.find(c => c.id === S.compId), src = sources(), lv = levelNow(), G = st.game && st.game.k === gst() ? st.game : null;
    const chip = (v, t) => `<button type="button" class="chip${lv === v ? ' on' : ''}" data-lv="${v}">${t}</button>`;
    box.innerHTML = `<p class="note">For <b>Grade ${E(S.grade)} · ${E(subjLabel(S.subject, S.grade))} · Term ${E(S.term)}</b>${cur ? `<br>Lesson: ${E(shortTitle(cur.title))}` : ''}. <a href="#step1">Change in step 1 above</a>.</p>
      <div class="lbl">1. Get words with clues</div>
      <div class="chips">${src.map(s => s.words.length >= 4 ? `<button type="button" class="btn small ghost" data-src="${s.k}">${E(s.label)} (${s.words.length} ready)</button>` : '').join('')}${cur ? `<button type="button" class="btn small" id="wgAI" ${busy ? 'disabled' : ''}>✨ AI words for this lesson</button>` : ''}</div>
      ${src[src.length - 1].words.length < 4 ? '<p class="note">This subject has few ready one-word answers. Use the AI button or type your own words.</p>' : ''}
      <label><div class="lbl">2. Check the list <span class="note">(one per line: word = clue · no clue needed for a word search · up to ${MAXW} words)</span></div>
      <textarea id="wgText" rows="9" style="width:100%" placeholder="photosynthesis = How plants make their own food&#10;oxygen = The gas that we breathe in">${E(st.text[gst()] || '')}</textarea></label>
      <div class="lbl">3. Word search level</div><div class="chips">${chip('easy', 'Easy: → ↓')}${chip('medium', 'Medium: + diagonal')}${chip('hard', 'Hard: + backwards')}</div>
      <button type="button" class="btn big" id="wgMake">Make word search and crossword</button>
      <p id="wgStatus" role="status" class="note">${E(note)}</p><div id="wgOut"></div>`;
    box.querySelectorAll('[data-src]').forEach(b => b.onclick = () => { const s = src.find(z => z.k === b.dataset.src), r = rand(newSeed()); st.text[gst()] = toText(shuffle(s.words, r).slice(0, 12)); st.src = b.dataset.src; note = `${Math.min(12, s.words.length)} words added.${s.words.length > 12 ? ' Tap again for other words.' : ''} Check the list, then press Make.`; persist(); render(); });
    box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { st.level = b.dataset.lv; persist(); render(); });
    $w('#wgText').oninput = e => { st.text[gst()] = e.target.value.slice(0, 6000); st.src = ''; persist(); };
    $w('#wgMake').onclick = make; const ai = $w('#wgAI'); if (ai) ai.onclick = askAI;
    if (!G) return;
    const W = words(G.fl), out = $w('#wgOut'), tab = (k, t) => `<button type="button" class="tab${view === k ? ' on' : ''}" data-v="${k}">${t}</button>`;
    if (view === 'cw' && !G.cw) view = 'ws';
    const paper = view === 'ws' ? `<p>${E(W.wsd[G.lv])}</p>${wsSvg(G.ws)}<p style="line-height:2">${G.ws.words.map(w => `<span style="display:inline-block;margin-right:18px">☐ ${E(w)}</span>`).join('')}</p>`
      : view === 'cw' ? `<p>${E(W.cwd)}</p>${cwSvg(G.cw)}${clueHtml(G.cw, W)}` : `${wsSvg(G.ws, 1)}${G.cw ? `<div style="margin-top:14px">${cwSvg(G.cw, 1)}</div>${clueHtml(G.cw, W, 1)}` : ''}`;
    out.innerHTML = `<div class="tabs" role="tablist">${tab('ws', 'Word search')}${G.cw ? tab('cw', 'Crossword') : ''}${tab('key', 'Answer key')}</div>
      <div class="tp-paper"><p class="tp-c1"><b>${E(view === 'key' ? W.key : titleOf(G, W, view))}</b></p>${G.lesson ? `<p class="tp-c1 note">${E(G.lesson)}</p>` : ''}${paper}</div>
      <div class="tp-dl"><button type="button" class="btn" data-dl="ws">⬇ PDF: word search</button> ${G.cw ? '<button type="button" class="btn" data-dl="cw">⬇ PDF: crossword</button>' : ''} <button type="button" class="btn ghost" data-dl="docx">⬇ Word: all, with answer key</button></div>
      <p class="note">In the PDFs, the answer key is on its own last page. Do not print that page for learners.</p>`;
    out.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { view = b.dataset.v; render(); });
    out.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => download(b.dataset.dl));
  }

  /* ---------- PDF ---------- */
  function pdf(G, kind) {
    const J = pdfLib(); if (!J) return null;
    const W = words(G.fl), pp = PAPERS[S.paper] || PAPERS.short, doc = new J({unit: 'pt', format: [pp.w, pp.h]}), M = 44, Wd = pp.w - 2 * M, B = pp.h - M; let y = M; doc.setLineHeightFactor(1.3);
    const put = (t, size, style, o = {}) => { doc.setFont(PF(), style || 'normal'); doc.setFontSize(size); const ln = doc.splitTextToSize(safe(String(t)), o.w || Wd), h = ln.length * size * 1.3; if (y + h > B) { doc.addPage(); y = M; } ln.forEach((l, k) => doc.text(l, o.center ? (pp.w - doc.getTextWidth(l)) / 2 : M, y + size + k * size * 1.3)); y += h; };
    const head = what => { const d = schoolGet(); if (d.school) put(d.school, 10, 'normal', {center: 1}); put(what, 15, 'bold', {center: 1}); if (G.lesson) put(G.lesson, 9.5, 'normal', {center: 1}); y += 8; };
    const mid = (x, t, size, by) => { doc.setFontSize(size); doc.text(t, x - doc.getTextWidth(t) / 2, by); };
    const wsGrid = key => {
      const n = G.ws.n, s = Math.min(Wd / n, 30, (B - y - (key ? 0 : 110)) / n), x0 = (pp.w - n * s) / 2; doc.setDrawColor(70);
      if (key) { doc.setDrawColor(255, 217, 138); doc.setLineWidth(s * .7); doc.setLineCap('round'); G.ws.pos.forEach(([a, b, c, d]) => doc.line(x0 + (b + .5) * s, y + (a + .5) * s, x0 + (d + .5) * s, y + (c + .5) * s)); doc.setLineCap('butt'); doc.setDrawColor(70); }
      doc.setLineWidth(.8); doc.rect(x0, y, n * s, n * s); doc.setFont(PF(), 'normal');
      G.ws.g.forEach((row, r) => [...row].forEach((ch, c) => mid(x0 + (c + .5) * s, ch, s * .6, y + (r + .5) * s + s * .21))); y += n * s + 14;
    };
    const cwGrid = key => {
      const {H, W: w, g, num} = G.cw, s = Math.min(Wd / w, 26, (B - y) * (key ? .7 : .56) / H), x0 = (pp.w - w * s) / 2; doc.setDrawColor(30); doc.setLineWidth(.8); doc.setFont(PF(), 'normal');
      for (let r = 0; r < H; r++) for (let c = 0; c < w; c++) if (g[r][c]) { doc.rect(x0 + c * s, y + r * s, s, s); const k = num[r + ',' + c]; if (k) { doc.setFontSize(s * .28); doc.text(String(k), x0 + c * s + 1.8, y + r * s + s * .3); } if (key) mid(x0 + (c + .5) * s, g[r][c], s * .52, y + r * s + s * .8); }
      y += H * s + 12;
    };
    const nameLine = () => { put(`${W.name}: ______________________   ${W.sec}: ___________   ${W.date}: _______`, 10.5); y += 6; };
    const clues = key => ['across', 'down'].forEach((k, i) => { if (!G.cw[k].length) return; y += 5; if (y > B - 45) { doc.addPage(); y = M; } put(i ? W.d : W.a, 11.5, 'bold'); G.cw[k].forEach(c => put(key ? `${c.n}. ${c.w}` : clueText(c), 10.5)); });
    head(titleOf(G, W, kind)); nameLine();
    if (kind === 'ws') {
      put(W.wsd[G.lv], 10.5); y += 6; wsGrid();
      const cols = 4, cw = Wd / cols; doc.setFont(PF(), 'normal'); doc.setFontSize(11.5); G.ws.words.forEach((w, i) => { const c = i % cols; if (!c && i) y += 19; doc.setLineWidth(.8); doc.rect(M + c * cw, y + 3, 8, 8); doc.setFontSize(11.5); doc.text(safe(w), M + c * cw + 13, y + 11); });
    } else { put(W.cwd, 10.5); y += 6; cwGrid(); clues(); }
    doc.addPage(); y = M; put(W.key, 14, 'bold', {center: 1}); put(titleOf(G, W, kind), 10, 'normal', {center: 1}); y += 8;
    if (kind === 'ws') wsGrid(1); else { cwGrid(1); clues(1); }
    return pdfStamp(doc).output('blob');
  }

  /* ---------- Word ---------- */
  async function docx(G) {
    if (!window.JSZip) { toast('Word tool did not load. Check your internet connection and reload.'); return null; }
    const W = words(G.fl), pg = {short: [12240, 15840], long: [12240, 18720], a4: [11906, 16838]}[S.paper] || [12240, 15840], full = pg[0] - 2160, body = [];
    const ctr = (t, o) => para(t, o).replace('</w:pPr>', '<w:jc w:val="center"/></w:pPr>');
    const run = (t, sz, o = '') => `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${o}<w:sz w:val="${sz}"/></w:rPr><w:t>${x(t)}</w:t></w:r>`;
    const line = (sides, v) => '<w:tcBorders>' + sides.map(k => `<w:${k} w:val="${v}" w:sz="6" w:space="0" w:color="333333"/>`).join('') + '</w:tcBorders>', SD = ['top', 'left', 'bottom', 'right'];
    const table = (rows, cols, s, cellOf) => `<w:tbl><w:tblPr><w:tblW w:w="${cols * s}" w:type="dxa"/><w:jc w:val="center"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="20" w:type="dxa"/><w:right w:w="20" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${s}"/>`.repeat(cols)}</w:tblGrid>` + Array.from({length: rows}, (_, r) => `<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${s}" w:hRule="exact"/></w:trPr>` + Array.from({length: cols}, (_, c) => { const k = cellOf(r, c); return `<w:tc><w:tcPr><w:tcW w:w="${s}" w:type="dxa"/>${k.b || ''}${k.sh ? '<w:shd w:val="clear" w:color="auto" w:fill="FFE3A6"/>' : ''}${k.va ? '<w:vAlign w:val="center"/>' : ''}</w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0"/>${k.va ? '<w:jc w:val="center"/>' : ''}</w:pPr>${k.t || ''}</w:p></w:tc>`; }).join('') + '</w:tr>').join('') + '</w:tbl>';
    const wsT = key => { const n = G.ws.n, s = Math.min(560, Math.floor(full / n)), on = new Set(); if (key) G.ws.pos.forEach(([a, b, c, d]) => { const L = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let k = 0; k <= L; k++) on.add((a + Math.sign(c - a) * k) + ',' + (b + Math.sign(d - b) * k)); });
      return table(n, n, s, (r, c) => ({va: 1, sh: on.has(r + ',' + c), t: run(G.ws.g[r][c], Math.min(28, Math.floor(s / 19))), b: line([r === 0 && 'top', c === 0 && 'left', r === n - 1 && 'bottom', c === n - 1 && 'right'].filter(Boolean), 'single')})); };
    const cwT = key => { const {H, W: w, g, num} = G.cw, s = Math.min(500, Math.floor(full / w)); return table(H, w, s, (r, c) => g[r][c] ? {b: line(SD, 'single'), t: (num[r + ',' + c] ? run(num[r + ',' + c], 13) : '') + (key ? run((num[r + ',' + c] ? '' : ' ') + g[r][c], 22) : '')} : {}); };
    const top = t => { const d = schoolGet(); if (d.school) body.push(ctr(d.school, {sz: 20})); body.push(ctr(t, {b: 1, sz: 30})); if (G.lesson) body.push(ctr(G.lesson, {sz: 19})); };
    const nameL = para(`${W.name}: ________________________   ${W.sec}: ____________   ${W.date}: ________`, {before: 120});
    const clues = key => ['across', 'down'].forEach((k, i) => { if (!G.cw[k].length) return; body.push(para(i ? W.d : W.a, {b: 1, before: 160})); G.cw[k].forEach(c => body.push(para(key ? `${c.n}. ${c.w}` : clueText(c)))); });
    top(titleOf(G, W, 'ws')); body.push(nameL, para(W.wsd[G.lv], {before: 80}), wsT(), para(' '), para(G.ws.words.map(w => '☐ ' + w).join('      ')));
    if (G.cw) { body.push(PB); top(titleOf(G, W, 'cw')); body.push(nameL, para(W.cwd, {before: 80}), cwT(), para(' ')); clues(); }
    body.push(PB, ctr(W.key, {b: 1, sz: 28}), ctr(titleOf(G, W, 'ws'), {sz: 20}), wsT(1), para(' '));
    if (G.cw) { body.push(PB, ctr(W.key, {b: 1, sz: 28}), ctr(titleOf(G, W, 'cw'), {sz: 20}), cwT(1), para(' ')); clues(1); }
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', OX = 'http://schemas.openxmlformats.org/', WN = `xmlns:w="${OX}wordprocessingml/2006/main"`, z = new JSZip();
    z.file('[Content_Types].xml', `${X}<Types xmlns="${OX}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>`);
    z.file('_rels/.rels', `${X}<Relationships xmlns="${OX}package/2006/relationships"><Relationship Id="rId1" Type="${OX}officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
    z.file('word/_rels/document.xml.rels', `${X}<Relationships xmlns="${OX}package/2006/relationships"><Relationship Id="rIdFt1" Type="${OX}officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>`);
    z.file('word/footer1.xml', `${X}<w:ftr ${WN}>${ctr(GP_TAG, {sz: 15})}</w:ftr>`);
    z.file('word/document.xml', `${X}<w:document ${WN} xmlns:r="${OX}officeDocument/2006/relationships"><w:body>${body.join('')}<w:sectPr><w:footerReference w:type="default" r:id="rIdFt1"/><w:pgSz w:w="${pg[0]}" w:h="${pg[1]}"/><w:pgMar w:top="1000" w:right="1080" w:bottom="1000" w:left="1080" w:header="720" w:footer="600" w:gutter="0"/></w:sectPr></w:body></w:document>`);
    return z.generateAsync({type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  }
  async function download(kind) {
    const G = st.game; if (!G) return;
    window.gpTrack && gpTrack('download', {detail: 'game-' + kind});
    try {
      if (kind !== 'docx' && window.GP_PDF) await GP_PDF.load();
      const b = kind === 'docx' ? await docx(G) : pdf(G, kind); if (!b) return;
      const name = `G${G.g}-${G.subj}-Term${G.t}-${{ws: 'word-search', cw: 'crossword', docx: 'word-games'}[kind]}`.replace(/[^A-Za-z0-9]+/g, '-') + (kind === 'docx' ? '.docx' : '.pdf');
      const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); toast('Download started: ' + name);
    } catch (e) { console.error(e); toast('Could not make the file. Please try again.'); }
  }

  let tm = null, last = '';
  function init() {
    const d = $w('#wordPrep'); if (!d) return; readStore();
    const go = () => { const k = gst() + S.compId; if (k !== last) { last = k; note = ''; } render(); };
    d.addEventListener('toggle', () => { if (d.open) go(); });
    const later = () => { clearTimeout(tm); tm = setTimeout(() => { if (d.open && gst() + S.compId !== last) go(); }, 80); };
    const s1 = $w('#step1'); if (s1) { s1.addEventListener('click', later); s1.addEventListener('change', later); }
    if (d.open) go();
  }
  window.gpWordGames = {wordSearch, crossword, parse, hits, sources, letters};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
