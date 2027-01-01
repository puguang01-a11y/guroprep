/* Activity pages: printable, black-and-white class activities made from the same checked item banks as the worksheets.
   Group activity sheet, task cards, board game, matching cards, bingo, sorting cards and "Find someone who".
   Everything is made on the teacher's device; only the event name, grade and subject are counted. Needs the globals of classroom-tools.html. */
(function () {
  const $a = s => document.querySelector(s), E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const KEY = 'guroprep.activity.v1', st = {level: 'M', size: 45};
  try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d) { if (/^[MFCE]$/.test(d.level)) st.level = d.level; if (d.size >= 5 && d.size <= 80) st.size = d.size; } } catch (e) {}
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  const newSeed = () => Math.floor(Math.random() * 1e9), mix = (r, a) => { const o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const comp = () => listFor(S).find(c => c.id === S.compId) || null;

  /* ---------- items ---------- */
  const OPENA = /\b(vary|varies|accept|sample|possible answers?|teacher-scored|check that|check the|own words|iba-iba|tanggapin|maaaring sagot|halimbawa|sariling sagot|rubric)\b/i;
  const LOOSE = /\b(these|those|following|underlined|above|below|activity|drawing|picture|table|graph|passage|story|text above|sumusunod|larawan|nakasalungguhit|talahanayan|gawain)\b/i;
  const cut = q => q.replace(/\s*\(a\)\s[\s\S]*$/i, '').replace(/[ \t]+/g, ' ').trim(), clean = a => a.replace(/^\([a-h]\)\s*/i, '').trim(), norm = s => s.toLowerCase().replace(/[\s.,;:!?"“”'’]+/g, ' ').trim();
  function items(c, seed) {
    const per = {M: [['F', 12], ['C', 14], ['E', 12]], F: [['F', 34], ['C', 6]], C: [['C', 34], ['F', 4]], E: [['E', 34], ['C', 6]]}[st.level], out = [], seen = new Set();
    for (const [lv, n] of per) { let its = []; try { its = makeItems(c, lv, n, seed + lv.charCodeAt(0)); } catch (e) {}
      for (const it of its) { let q, a; try { q = String(itemText(c, it)).trim(); a = String((itemAns(c, it) || {}).a || '').trim(); } catch (e) { continue; }
        const p = it.p || {}, k = norm(q) + (p.fig ? '|' + (p.alt || a) : ''); if (!q || !a || seen.has(k)) continue; seen.add(k);
        out.push({q, a, lv, fig: p.fig || null, pid: p.pid || null, hands: !!p.hands, ch: /\(a\)\s/i.test(q), ca: clean(a), cq: cut(q)}); } }
    return out;
  }
  const BADA = /^(yes|no|true|false|tama|mali|oo|hindi|agree|disagree|both|none|all|opo)\b/i;
  /* A question and its answer can be separated onto two cards only when the question makes sense alone and the answer belongs to one card. */
  function pairs(its, maxA) {
    const A = new Map(), Q = new Set();
    for (const x of its) {
      if (x.fig || x.pid || x.hands || OPENA.test(x.a) || LOOSE.test(x.cq)) continue;
      if (x.ch) { const n = (x.q.match(/\([a-h]\)\s/gi) || []).length; if (n < 3 || !(/^(what|who|where|when|ano|sino|saan|kailan)\b/i.test(x.cq) || /_{2,}[.?]?$/.test(x.cq)) || /\b(best|next|should|first|not|correct|right|pinaka\w*|dapat|hindi|wasto|tama)\b/i.test(x.cq)) continue; }
      if (x.ca.length > maxA || x.cq.length > 125 || BADA.test(x.ca) || /\n/.test(x.cq)) continue;
      const a = norm(x.ca), q = norm(x.cq); if (!a && !/[<>=]/.test(x.ca) || A.has(a) || Q.has(q)) continue; A.set(a, {q: x.cq, a: x.ca}); Q.add(q);
    }
    return [...A.values()];
  }
  function sorting(its, r) {
    const m = new Map(), Q = new Set();
    for (const x of its) { if (x.fig || x.pid || x.hands || OPENA.test(x.a) || LOOSE.test(x.cq) || x.ca.length > 34 || x.cq.length > 150 || x.cq.length < 3 || /^(re)?arrange|^ayusin|^rewrite/i.test(x.cq) || /\(\w+\/\w+\)/.test(x.cq) && !/\((is\/are|are\/is|was\/were|has\/have)\)/i.test(x.cq)) continue;
      const q = norm(x.cq) || x.cq; if (Q.has(q)) continue; Q.add(q); const k = norm(x.ca) || x.ca; if (!m.has(k)) m.set(k, {name: x.ca, list: []}); m.get(k).list.push(x.cq); }
    const all = [...m.values()], n = all.reduce((s, x) => s + x.list.length, 0), cats = all.filter(x => x.list.length >= 3).sort((a, b) => b.list.length - a.list.length).slice(0, 4), got = cats.reduce((s, x) => s + x.list.length, 0);
    if (cats.length < 2 || got < 8 || got < n * .6) return null;
    const each = Math.floor(16 / cats.length); let cards = []; cats.forEach((c, i) => mix(r, c.list).slice(0, each).forEach(q => cards.push({q, c: i})));
    return {cats: cats.map(c => c.name[0].toUpperCase() + c.name.slice(1)), cards: mix(r, cards)};
  }
  function deck(its, n) {
    let P = its.filter(x => !x.hands && x.q.length <= (x.fig ? 190 : 330) && (x.q.match(/\n/g) || []).length < 7), pid = null;
    const ids = {}; P.forEach(x => { if (x.pid) ids[x.pid] = (ids[x.pid] || 0) + 1; }); const top = Object.keys(ids).sort((a, b) => ids[b] - ids[a])[0];
    if (top && ids[top] >= 4) { pid = top; P = P.filter(x => x.pid === top); } else P = P.filter(x => !x.pid);
    const sure = P.filter(x => !OPENA.test(x.a)); if (sure.length >= 6) P = sure;
    /* the same question with other choices is used only when there are too few cards */
    const sk = new Set(), one = P.filter(x => { const k = norm(x.cq) + '|' + norm(x.ca) + (x.fig ? x.q + JSON.stringify(x.fig).length : ''); if (sk.has(k)) return false; sk.add(k); return true; }); if (one.length >= 8 || one.length >= P.length) P = one;
    if (P.length > n) { const by = ['F', 'C', 'E'].map(l => P.filter(x => x.lv === l)), take = [], idx = [0, 0, 0]; let g = 0; while (take.length < n && g++ < 200) { const i = g % 3; if (by[i][idx[i]]) take.push(by[i][idx[i]++]); } P = take; }
    return {cards: P.sort((a, b) => 'FCE'.indexOf(a.lv) - 'FCE'.indexOf(b.lv)), pass: pid ? PASS.find(p => p.id === pid) : null};
  }

  /* ---------- one set for a lesson ---------- */
  function make(c, seed) {
    const r = rng(seed), fl = isFil({comp: c}), task = isTaskComp(c), its = items(c, seed), G = {id: c.id, seed, g: +S.grade, subj: S.subject, t: +S.term, fl, title: shortTitle(c.title).replace(/::/g, ':'), task, level: st.level, instr: String(instrOf(c) || '').replace(/^(Answer (each|the) (item|question)s?\.|Sagutin ang (bawat|mga) (tanong|aytem)\.)$/i, '')};
    const N = notesOf({comp: c}); let act = N && N.act || '', dq = N && N.dq || '';
    if (c.subj === 'Science' && typeof SCIB !== 'undefined' && c.cfg && SCIB[c.cfg.key] && SCIB[c.cfg.key].act) act = SCIB[c.cfg.key].act;
    if (act) G.sheet = {act, dq};
    if (task) { const d = its.filter(x => x.q.length <= 420).slice(0, 8); if (d.length >= 3) { G.group = d; try { G.rub = SK.e_task.rubric(c.cfg); } catch (e) {} } return G; }
    const D = deck(mix(r, its), 16); if (D.cards.length >= 6) { G.cards = D.cards; G.pass = D.pass; if (D.cards.length >= 8) G.board = D; }
    const P = pairs(mix(r, its), 44); if (P.length >= 6) { const p = P.slice(0, 12); G.match = {p, ord: mix(r, p.map((_, i) => i))}; }
    const B = pairs(mix(r, its), 22); if (B.length >= 12) { const p = B.slice(0, 16); G.bingo = {p, boards: Array.from({length: 6}, () => mix(r, p.map((_, i) => i)).slice(0, 9))}; }
    const s = sorting(mix(r, its), r); if (s) G.sort = s;
    const H = mix(r, its).filter(x => !x.fig && !x.pid && !x.hands && !OPENA.test(x.a) && !/\n/.test(x.q) && x.q.length <= 105).filter((x, i, a) => a.findIndex(z => norm(z.cq) + norm(z.ca) === norm(x.cq) + norm(x.ca)) === i); if (H.length >= 9) G.who = H.slice(0, H.length >= 12 ? 12 : 9);
    return G;
  }

  /* ---------- words on the pages ---------- */
  const T = fl => fl ? {
    sheet: 'Gawaing Pangkat', cards: 'Task Cards', board: 'Board Game', match: 'Pagtapatin ang mga Kard', bingo: 'Bingo', sort: 'Pagpapangkat ng mga Kard', who: 'Hanapin ang Kaklase', group: 'Mga Gawain ng Pangkat', all: 'Lahat',
    name: 'Pangalan', sec: 'Baitang at Pangkat', date: 'Petsa', grp: 'Pangkat', key: 'Susi sa Pagwawasto (para sa guro)', guide: 'Gabay ng guro', num: 'Blg.', ans: 'Sagot', read: 'Basahin muna ang teksto',
    roles: 'Mga tungkulin', role: ['Pinuno', 'Tagabasa', 'Tagasulat', 'Tagapag-ulat', 'Tagabantay ng oras'], what: 'Gagawin namin', out: 'Ginawa o natuklasan namin', say: 'Ang sagot namin', dqOwn: 'Ano ang pinakamahalagang natutuhan ng pangkat?', self: 'Lagyan ng tsek: Tumulong ang lahat [  ]   Nakinig kami sa isa\'t isa [  ]   Natapos sa oras [  ]',
    dcards: 'Panuto: Kumuha ng kard. Hanapin ang kaparehong bilang sa papel at isulat ang sagot. Ipasa ang kard at kumuha ng iba.', dboard: 'Panuto: Maghalinhinan sa pagkuha ng numero. Umusad at kumuha ng task card. Kung tama ang sagot, manatili sa bagong puwesto. Kung mali, bumalik sa dating puwesto.', dmatch: 'Panuto: Gupitin ang mga kard. Pagtapatin ang tanong (bilang) at ang sagot (titik).', dbingo: 'Panuto: Makinig sa tanong. Takpan o markahan ang sagot sa board. Ang unang makabuo ng tatlong magkakahanay ang panalo.', dsort: 'Panuto: Gupitin ang mga kard. Ilagay ang bawat isa sa tamang hanay at ipaliwanag kung bakit.', dwho: 'Panuto: Maghanap ng kaklaseng makasasagot. Ipasulat ang kaniyang pangalan at sagot. Isang beses lang puwedeng sumagot ang bawat kaklase.', dgroup: 'Panuto: Pumili ng gawain. Maghati ng tungkulin, mag-ensayo at ipakita sa klase.',
    start: 'SIMULA', fin: 'WAKAS', go: 'Umusad ng 2', back: 'Umurong ng 1', skip: 'Magpahinga', again: 'Ulitin ang kuha', slips: 'Walang dice? Gupitin ang mga numerong ito, tiklupin at bumunot ng isa sa bawat pagkakataon. Gumamit ng butones o bato bilang piyesa.', who2: 'Pangalan', score: 'Puntos', read2: 'Basahin nang malakas sa anumang ayos. Lagyan ng tsek ang nabasa na.', rub: 'Rubrik', crit: 'Pamantayan', term: 'Termino', cutl: 'Gupitin sa mga linya'} : {
    sheet: 'Group Activity Sheet', cards: 'Task Cards', board: 'Board Game', match: 'Matching Cards', bingo: 'Bingo', sort: 'Sorting Cards', who: 'Find Someone Who', group: 'Group Task Cards', all: 'All',
    name: 'Name', sec: 'Grade & Section', date: 'Date', grp: 'Group', key: 'Answer Key (for the teacher)', guide: 'Teacher guide', num: 'No.', ans: 'Answer', read: 'Read the text first',
    roles: 'Our roles', role: ['Leader', 'Reader', 'Recorder', 'Speaker', 'Time keeper'], what: 'What we will do', out: 'What we did or found', say: 'Our answer', dqOwn: 'What is the most important thing that our group learned?', self: 'Check: Everyone helped [  ]   We listened to each other [  ]   We finished on time [  ]',
    dcards: 'Directions: Take a card. Find the same number on your paper and write the answer. Pass the card and take another.', dboard: 'Directions: Take turns to draw a number. Move, then take a task card. If your answer is correct, stay on the new space. If not, go back to where you were.', dmatch: 'Directions: Cut out the cards. Match each question (number) with its answer (letter).', dbingo: 'Directions: Listen to the question. Cover or mark the answer on your board. The first group with three in a line wins.', dsort: 'Directions: Cut out the cards. Put each card in the correct column and explain why.', dwho: 'Directions: Find a classmate who can answer. Ask them to write their name and the answer. Each classmate may answer only once.', dgroup: 'Directions: Choose a task. Share the roles, practice, then show it to the class.',
    start: 'START', fin: 'FINISH', go: 'Go ahead 2', back: 'Go back 1', skip: 'Rest 1 turn', again: 'Draw again', slips: 'No dice? Cut out these numbers, fold them and draw one each turn. Use buttons or small stones as markers.', who2: 'Name', score: 'Score', read2: 'Read aloud in any order. Check each one that you have read.', rub: 'Rubric', crit: 'Criteria', term: 'Term', cutl: 'Cut along the lines'};
  const KINDS = ['sheet', 'group', 'cards', 'board', 'match', 'bingo', 'sort', 'who'];
  const INFO = {
    sheet: ['Roles, the activity and space for results', g => `1 page for each group`], group: ['Performance tasks with roles and a rubric', g => '1 set for the class; each group takes 1 card'], cards: ['Questions to pass around, with an answer sheet', g => '1 set for each group'],
    board: ['A race game that uses the task cards', g => '1 board and 1 set of task cards for each group'], match: ['Cut and match the questions and answers', g => '1 set for each group'], bingo: ['6 different boards and the questions to read', g => '1 board for each group'], sort: ['Cut and put the cards in the correct column', g => '1 set for each group'], who: ['Learners walk around and ask classmates', g => '1 page for each learner, or copy it on the board']};
  const has = (G, k) => !!G[k];

  /* ---------- PDF ---------- */
  function pdf(G, kinds) {
    const J = pdfLib(); if (!J) return null;
    const W = T(G.fl), pp = PAPERS[S.paper] || PAPERS.short, doc = new J({unit: 'pt', format: [pp.w, pp.h]}), M = 36, Wd = pp.w - 2 * M, B = pp.h - 34, young = G.g <= 3; let y = M, first = true; doc.setLineHeightFactor(1.25);
    const font = (sz, b) => { doc.setFont(PF(), b || 'normal'); doc.setFontSize(sz); };
    const page = () => { if (!first) doc.addPage(); first = false; y = M; };
    const wrap = (t, sz, w, b) => { font(sz, b); return String(t).split('\n').flatMap(l => doc.splitTextToSize(safe(l), w)); };
    const put = (t, sz, b, o = {}) => { const ln = wrap(t, sz, o.w || Wd, b); for (const l of ln) { if (y + sz * 1.3 > B) { doc.addPage(); y = M; font(sz, b); } doc.text(l, o.c ? (pp.w - doc.getTextWidth(l)) / 2 : (o.x || M), y + sz); y += sz * 1.28; } };
    const head = (t, dir, names) => { page(); put(t, 15, 'bold', {c: 1}); put(`${subjLabel(G.subj, G.g)} ${G.g} · ${W.term} ${G.t} · ${G.title}`, 8.5, 'normal', {c: 1}); y += 4; if (names) { put(names, 10); y += 4; } if (dir) { put(dir, 10); y += 5; } };
    const nm = `${W.name}: ______________________________   ${W.sec}: ______________   ${W.date}: _________`, gr = `${W.grp}: ____________________________________   ${W.sec}: ______________   ${W.date}: _________`;
    /* text centred in a box, made smaller until it fits */
    const fit = (t, x, yy, w, h, max, b, left) => { let sz = max, ln; for (; sz > 6.4; sz -= .5) { ln = wrap(t, sz, w, b); if (ln.length * sz * 1.25 <= h && ln.every(l => doc.getTextWidth(l) <= w + 1)) break; } font(sz, b); const H = ln.length * sz * 1.25, y0 = yy + Math.max(0, (h - H) / 2) + sz * .95; ln.forEach((l, i) => doc.text(l, left ? x : x + (w - doc.getTextWidth(l)) / 2, y0 + i * sz * 1.25)); return sz; };
    const opt = q => q.replace(/\s+(\([a-h]\)\s)/g, '\n$1');
    const dash = on => { doc.setLineDashPattern(on ? [4, 3] : [], 0); doc.setDrawColor(on ? 110 : 40); doc.setLineWidth(on ? .7 : .9); };
    const grid = (n, cols, h, draw, d = true) => { const w = Wd / cols; for (let i = 0; i < n; i++) { const c = i % cols; if (!c && y + h > B + .5) { doc.addPage(); y = M; } dash(d); doc.rect(M + c * w, y, w, h); dash(false); draw(i, M + c * w, y, w, h); if (c === cols - 1 || i === n - 1) y += h; } };
    const badge = (t, x, yy) => { doc.setLineWidth(.8); doc.setDrawColor(40); doc.circle(x + 15, yy + 15, 9.5, 'S'); font(10, 'bold'); const s = String(t); doc.text(s, x + 15 - doc.getTextWidth(s) / 2, yy + 18.6); };
    const list = rows => { const cw = (Wd - 16) / 2; let col = 0, top = y, low = y; rows.forEach(([n, a]) => { const ln = wrap(`${n}.  ${a}`, 9.5, cw), h = ln.length * 12 + 3; if (y + h > B) { low = Math.max(low, y); if (col) { doc.addPage(); top = M; col = 0; low = M; } else col = 1; y = top; } font(9.5); ln.forEach((l, i) => doc.text(l, M + col * (cw + 16), y + 9.5 + i * 12)); y += h; }); y = Math.max(low, y); };
    const big = young ? 15 : 12.5;
    let cardsDone = false;
    const passage = () => { if (!G.pass) return; head(G.pass.title, W.read + '.'); put(G.pass.text, young ? 13.5 : 11.5); };
    const taskCards = () => { if (cardsDone) return; cardsDone = true; passage(); const n = G.cards.length; head(W.cards, `${G.instr ? G.instr + ' ' : ''}(${W.cutl}.)`);
      const fig = G.cards.some(c => c.fig), long = G.cards.some(c => c.q.length > 210), rows = fig || long ? 3 : 4, h = (pp.h - 2 * M - 4) / rows - 1, h1 = (B - y) / rows;
      let hh = h1; const w = Wd / 2; for (let i = 0; i < n; i += 2) { if (y + hh > B + 1) { doc.addPage(); y = M; hh = h; } for (let c = 0; c < 2 && i + c < n; c++) { const k = G.cards[i + c], x = M + c * w; dash(true); doc.rect(x, y, w, hh); dash(false); badge(i + c + 1, x, y);
        let ty = y + 28, th = hh - 36; if (k.fig && window.GPFIG) { const z = GPFIG.size(k.fig), sc = Math.min(1.25, (w - 60) / z.w, (hh * .5) / z.h); const fw = z.w * Math.min(1, sc); GPFIG.pdf(doc, k.fig, x + (w - fw) / 2, y + 14, fw); const fh = z.h * Math.min(1, sc); ty = y + 16 + fh; th = hh - fh - 22; font(10); doc.setTextColor(0, 0, 0); }
        fit(opt(k.q), x + 14, ty, w - 28, th, big, 'normal', k.ch); } y += hh; }
      const half = (pp.h - 2 * M) / 2, two = n <= 16 && half > 300; page(); const sheet = y0 => { y = y0; put(`${W.cards}: ${G.title.length > 80 ? G.title.slice(0, 78) + '…' : G.title}`, 10.5, 'bold'); put(nm, 9.5); put(W.dcards, 8.5); y += 4; const cols = 2, rh = Math.min(34, ((two ? y0 + half - 14 : B) - y) / Math.ceil(n / cols)); grid(n, cols, rh, (i, x, yy) => { font(10, 'bold'); doc.text(`${i + 1}.`, x + 6, yy + rh / 2 + 3.5); }, false); };
      sheet(M); if (two) { dash(true); doc.line(M, M + half - 6, pp.w - M, M + half - 6); dash(false); sheet(M + half + 4); } };
    const cardKey = () => { head(`${W.key}: ${W.cards}`); list(G.cards.map((c, i) => [i + 1, c.a])); };
    const DO = {
      sheet() { head(W.sheet, '', gr); put(W.roles, 11, 'bold'); y += 2; grid(5, 5, 42, (i, x, yy, w) => { font(9, 'bold'); doc.text(W.role[i], x + 5, yy + 12); }, false); y += 9; put(W.what, 11, 'bold'); put(G.sheet.act, young ? 13 : 11.5); y += 8;
        put(W.out, 11, 'bold'); y += 3; const end = B - 132, hb = Math.max(150, end - y); doc.rect(M, y, Wd, hb); doc.setDrawColor(190); for (let l = y + 26; l < y + hb - 6; l += 26) doc.line(M + 10, l, M + Wd - 10, l); doc.setDrawColor(40); y += hb + 9; put(`${W.say}: ${G.sheet.dq || W.dqOwn}`, 11, 'bold'); y += 20; for (let k = 0; k < 2; k++) { doc.line(M, y, M + Wd, y); y += 22; } y -= 8; put(W.self, 9.5); },
      group() { head(W.group, W.dgroup); const d = G.group, lng = d.some(x => x.q.length > 230), h = Math.min(lng ? 230 : 165, (B - y) / (lng ? 3 : 4)); grid(d.length, 2, h, (i, x, yy, w, hh) => { badge(i + 1, x, yy); fit(d[i].q, x + 14, yy + 28, w - 28, hh - 52, big); font(8); doc.text(`${W.grp}: ____________________`, x + 14, yy + hh - 9); });
        if (G.rub && G.rub.rows) { head(`${W.rub}: ${G.rub.title}`, '', gr); const hc = [Wd - 200, 50, 50, 50, 50], row = (c, b, h) => { let x = M; if (y + h > B) { doc.addPage(); y = M; } c.forEach((t, i) => { doc.rect(x, y, hc[i], h); fit(String(t), x + 6, y + 3, hc[i] - 12, h - 6, i && !b ? 10 : 10.5, b ? 'bold' : 'normal', !i); x += hc[i]; }); y += h; }; row([W.crit, 4, 3, 2, 1], 1, 24); G.rub.rows.forEach(r => row([Array.isArray(r) ? r.join(': ') : r, '', '', '', ''], 0, 44)); y += 12; put(`${W.score}: ________`, 11, 'bold'); } },
      cards() { taskCards(); },
      board() { if (!cardsDone) taskCards(); head(W.board, W.dboard); const cols = 5, rows = 7, bot = 66, h = (B - y - bot) / rows, w = Wd / cols, N = cols * rows, up = [], sp = {5: W.go, 9: W.again, 13: W.back, 18: W.go, 22: W.skip, 27: W.back, 31: W.again};
        for (let i = 0; i < N; i++) { const r = Math.floor(i / cols), c = r % 2 ? cols - 1 - i % cols : i % cols, x = M + c * w, yy = y + (rows - 1 - r) * h; doc.setDrawColor(40); doc.setLineWidth(1); if (sp[i] || !i || i === N - 1) { doc.setFillColor(232, 232, 232); doc.rect(x, yy, w, h, 'FD'); } else doc.rect(x, yy, w, h);
          const t = !i ? W.start : i === N - 1 ? W.fin : sp[i] || ''; if (t) fit(t, x + 6, yy + 12, w - 12, h - 20, i && i < N - 1 ? 11 : 15, 'bold'); font(8); doc.text(String(i || ''), x + 5, yy + 10);
          if (i < N - 1 && i % cols === cols - 1) up.push([x + w / 2, yy]); }
        doc.setFillColor(40, 40, 40); up.forEach(([ux, yy]) => doc.triangle(ux - 8, yy + 7, ux + 8, yy + 7, ux, yy - 7, 'F'));
        y += rows * h + 6; put(W.slips, 8.5); const sw = 46; dash(true); for (let i = 0; i < 6; i++) { doc.rect(M + i * sw, y + 2, sw, 28); font(15, 'bold'); doc.text(String(i + 1), M + i * sw + sw / 2 - 4, y + 21); } dash(false); },
      match() { const {p, ord} = G.match; head(W.match, `${W.dmatch}${G.instr ? ' ' + G.instr : ''}`); const n = p.length, h = Math.min(104, (B - y) / Math.ceil(n * 2 / 3)), w = Wd / 3, L = i => String.fromCharCode(65 + i);
        grid(n * 2, 3, h, (i, x, yy, w, hh) => { if (i < n) { badge(i + 1, x, yy); fit(p[i].q, x + 9, yy + 25, w - 18, hh - 30, young ? 13 : 11.5); } else { badge(L(i - n), x, yy); fit(p[ord[i - n]].a, x + 9, yy + 25, w - 18, hh - 30, young ? 15 : 13, 'bold'); } }); },
      bingo() { const {p, boards} = G.bingo; head(W.bingo, W.dbingo); const gw = (Wd - 24) / 2, gh = (B - y - 20) / 3, y0 = y; boards.forEach((b, k) => { const x = M + (k % 2) * (gw + 24), yy = y0 + Math.floor(k / 2) * (gh + 10), ch = (gh - 16) / 3; font(9, 'bold'); doc.text(`${W.bingo} ${k + 1}`, x, yy + 9); font(8.5); const gt = `${W.grp}: ______________`; doc.text(gt, x + gw - doc.getTextWidth(gt), yy + 9); b.forEach((ix, i) => { const cx = x + (i % 3) * gw / 3, cy = yy + 14 + Math.floor(i / 3) * ch; doc.setLineWidth(1); doc.rect(cx, cy, gw / 3, ch); fit(p[ix].a, cx + 4, cy + 3, gw / 3 - 8, ch - 6, young ? 15 : 13, 'bold'); }); }); },
      sort() { const s = G.sort, n = s.cats.length; head(W.sort, W.dsort); const w = Wd / n; s.cats.forEach((c, i) => { doc.setFillColor(232, 232, 232); doc.rect(M + i * w, y, w, 34, 'FD'); fit(c, M + i * w + 5, y + 3, w - 10, 28, 13, 'bold'); doc.rect(M + i * w, y + 34, w, B - y - 34); });
        head(W.sort, `${W.cutl}.`); const long = s.cards.some(c => c.q.length > 90), h = long ? 92 : 74; grid(s.cards.length, 2 + (long ? 0 : 1), h, (i, x, yy, w, hh) => { badge(i + 1, x, yy); fit(s.cards[i].q, x + 28, yy + 6, w - 38, hh - 12, young ? 13.5 : 11.5); }); },
      who() { const a = G.who; head(W.who, W.dwho + (G.instr ? ' ' + G.instr : ''), nm); const h = (B - y) / (a.length / 3); grid(a.length, 3, h, (i, x, yy, w, hh) => { badge(i + 1, x, yy); fit(opt(a[i].q), x + 9, yy + 26, w - 18, hh - 76, young ? 12.5 : 11, 'normal', a[i].ch); font(8.5); doc.text(`${W.ans}: ________________________`.slice(0, 32), x + 9, yy + hh - 28); doc.text(`${W.who2}: ________________________`.slice(0, 32), x + 9, yy + hh - 10); }, false); }};
    const K = kinds.filter(k => has(G, k)); K.forEach(k => DO[k]());
    /* answer keys, last */
    if (K.includes('cards') || K.includes('board')) cardKey();
    if (K.includes('match')) { head(`${W.key}: ${W.match}`); list(G.match.p.map((p, i) => [i + 1, `${String.fromCharCode(65 + G.match.ord.indexOf(i))}   (${p.a})`])); }
    if (K.includes('bingo')) { head(`${W.bingo}: ${W.guide}`, `${W.read2}${G.instr ? ' ' + G.instr : ''}`); G.bingo.p.forEach((p, i) => { put(`[  ]  ${i + 1}. ${p.q}`, 10.5); put(`${W.ans}: ${p.a}`, 10.5, 'bold', {x: M + 24, w: Wd - 24}); y += 3; }); }
    if (K.includes('sort')) { head(`${W.key}: ${W.sort}`); G.sort.cats.forEach((c, i) => { put(c, 11.5, 'bold'); put(G.sort.cards.map((x, j) => x.c === i ? j + 1 : 0).filter(Boolean).join(', '), 11); y += 6; }); }
    if (K.includes('who')) { head(`${W.key}: ${W.who}`); list(G.who.map((c, i) => [i + 1, c.a])); }
    return pdfStamp(doc);
  }

  /* ---------- screen ---------- */
  let G = null, view = '', last = '', note = '';
  function preview(k) {
    const W = T(G.fl), li = a => `<ol class="ap-l">${a.map(x => `<li>${x}</li>`).join('')}</ol>`;
    if (k === 'sheet') return `<p><b>${E(W.what)}:</b> ${E(G.sheet.act)}</p>${G.sheet.dq ? `<p><b>${E(W.say)}:</b> ${E(G.sheet.dq)}</p>` : ''}`;
    if (k === 'group') return li(G.group.map(x => E(x.q)));
    if (k === 'cards' || k === 'board') return (k === 'board' ? `<p>${E(W.dboard)}</p>` : '') + (G.pass ? `<p><b>${E(W.read)}:</b> ${E(G.pass.title)}</p>` : '') + li(G.cards.map(c => `${E(c.q).replace(/\n/g, '<br>')}${c.fig && window.GPFIG ? `<span class="figbox">${GPFIG.svg(c.fig)}</span>` : ''} <span class="note">→ ${E(c.a)}</span>`));
    if (k === 'match') return li(G.match.p.map(p => `${E(p.q)} <span class="note">→ ${E(p.a)}</span>`));
    if (k === 'bingo') return li(G.bingo.p.map(p => `${E(p.q)} <span class="note">→ ${E(p.a)}</span>`));
    if (k === 'sort') return G.sort.cats.map((c, i) => `<p><b>${E(c)}</b></p>${li(G.sort.cards.filter(x => x.c === i).map(x => E(x.q)))}`).join('');
    return li(G.who.map(c => `${E(c.q)} <span class="note">→ ${E(c.a)}</span>`));
  }
  function render() {
    const box = $a('#apBody'); if (!box) return; const c = comp();
    if (!c || !c.sk || !SK[c.sk]) { box.innerHTML = '<p class="note">Choose a grade, subject and competency in <a href="#step1">step 1 above</a>. Activity pages are ready for lessons with ready questions.</p>'; G = null; return; }
    if (!G || G.id !== c.id || G.level !== st.level) G = make(c, newSeed());
    const W = T(false), ks = KINDS.filter(k => has(G, k)), groups = Math.max(1, Math.round(st.size / 6)); if (!ks.includes(view)) view = ks[0] || '';
    const chip = (v, t) => `<button type="button" class="chip${st.level === v ? ' on' : ''}" data-lv="${v}" aria-pressed="${st.level === v}">${t}</button>`;
    box.innerHTML = `<p class="note">For <b>Grade ${E(S.grade)} · ${E(subjLabel(S.subject, S.grade))} · Term ${E(S.term)}</b><br>Lesson: ${E(G.title)}. <a href="#step1">Change in step 1 above</a>.</p>
      ${G.task ? '' : `<div class="lbl">Level of the questions</div><div class="chips">${chip('M', 'Mixed')}${chip('F', 'Foundation')}${chip('C', 'Core')}${chip('E', 'Extension')}</div>`}
      <label><div class="lbl">Learners in the class</div><input type="number" id="apSize" min="5" max="80" value="${st.size}" style="width:90px"> <span class="note" id="apGroups">= about ${groups} groups of 5–6</span></label>
      ${ks.length ? `<div class="lbl">Activity pages for this lesson</div><div class="ap-g">${ks.map(k => `<div class="ap-c${view === k ? ' on' : ''}"><button type="button" class="ap-t" data-v="${k}" aria-pressed="${view === k}"><b>${E(W[k])}</b><span>${E(INFO[k][0])}</span><span class="note">Print ${E(INFO[k][1]())}</span></button><button type="button" class="btn small" data-dl="${k}">⬇ PDF</button></div>`).join('')}</div>
      <div class="tp-dl"><button type="button" class="btn" id="apAll">⬇ All pages in one PDF</button> ${G.task ? '' : '<button type="button" class="btn ghost" id="apNew">🔄 New questions</button>'}</div>
      <p id="apStatus" role="status" class="note">${E(note)}</p>
      <div class="tp-paper"><p class="tp-c1"><b>${E(T(G.fl)[view])}</b></p>${preview(view)}</div>
      <p class="note">Black and white, no projector needed. Answer keys are on the last pages: do not print them for learners. To save paper, keep the cut cards in an envelope and use them with your next section. Check the cards before class.</p>` : '<p class="note">This lesson is best taught with the plan and worksheet. No activity pages were made for it.</p>'}`;
    box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { st.level = b.dataset.lv; persist(); note = ''; render(); });
    box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { view = b.dataset.v; render(); });
    box.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => download([b.dataset.dl]));
    $a('#apSize').oninput = e => { const v = Math.round(+e.target.value); if (v >= 5 && v <= 80) { st.size = v; persist(); $a('#apGroups').textContent = `= about ${Math.max(1, Math.round(v / 6))} groups of 5–6`; } };
    const all = $a('#apAll'), nw = $a('#apNew'); if (all) all.onclick = () => download(ks); if (nw) nw.onclick = () => { G = make(c, newSeed()); note = 'New questions are ready.'; render(); };
  }
  async function download(ks) {
    if (!G) return;
    try {
      if (window.GP_PDF) await GP_PDF.load();
      const d = pdf(G, ks); if (!d) return; const b = d.output('blob'), name = `G${G.g}-${G.subj}-${G.title}`.replace(/[^A-Za-z0-9]+/g, '-').slice(0, 60).replace(/-$/, '') + `-${ks.length > 1 ? 'activity-pages' : ks[0] === 'who' ? 'find-someone-who' : T(false)[ks[0]].replace(/ /g, '-').toLowerCase()}.pdf`;
      const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000);
      if (window.gpTrack) { gpTrack('activity_made', {grade: S.grade, subject: S.subject}); gpTrack('download', {detail: 'activity-' + (ks.length > 1 ? 'all' : ks[0])}); }
      toast('Download started: ' + name);
    } catch (e) { console.error(e); toast('Could not make the file. Please try again.'); }
  }
  let tm = null; const now = () => S.grade + '|' + S.subject + '|' + S.term + '|' + S.compId;
  function init() {
    const d = $a('#actPrep'); if (!d) return; const go = () => { if (now() !== last) { last = now(); note = ''; } render(); };
    d.addEventListener('toggle', () => { if (d.open) go(); });
    const later = () => { clearTimeout(tm); tm = setTimeout(() => { if (d.open && now() !== last) go(); }, 120); };
    ['#step1'].forEach(s => { const e = $a(s); if (e) { e.addEventListener('click', later); e.addEventListener('change', later); } });
    const o = $a('#openAct'); if (o) o.onclick = () => { d.open = true; d.scrollIntoView({behavior: 'smooth', block: 'start'}); go(); };
    if (d.open) go();
  }
  window.gpActivity = {make, pdf, KINDS, has};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
