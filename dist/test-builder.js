/* GuroPrep Test & TOS maker (Classroom tools).
   Builds a quiz, summative test or term exam from the ready competencies of the grade, subject and term chosen in step 1:
   Table of Specifications (days → % → items, split Easy / Average / Difficult with item numbers), the test paper
   (optional Set A and Set B with the same TOS) and the answer key. Downloads: Word (everything, editable) and PDF.
   Items come from GuroPrep's item banks (Foundation → Easy, Core → Average, Extension → Difficult). No AI, no server.
   Uses the page's own helpers (S, listFor, SK, makeItems, itemText, itemAns, itemMeta, instrOf, PASS, schoolGet, PDF and Word helpers).
   Saved on this device only (localStorage key gpTest.v1). */
(() => {
  const KEY = 'gpTest.v1';
  const LV = ['F', 'C', 'E'];
  const MIXES = {'60-30-10': [.6, .3, .1], '50-30-20': [.5, .3, .2], '70-20-10': [.7, .2, .1]};
  const SIZES = [10, 15, 20, 25, 30, 40, 50];
  const TYPES = {
    quiz: {en: 'Quiz', fil: 'Maikling Pagsusulit', n: 10},
    summative: {en: 'Summative Test', fil: 'Lagumang Pagsusulit', n: 20},
    exam: {en: 'Term Examination', fil: 'Panterminong Pagsusulit', n: 40}
  };
  /* Items that point to something not printed on a test paper (a class activity, a drawing, a picture) are left out. */
  const NEEDS_MORE = /\b(the|your|this) (activity|investigation|drawing|picture|observation)\b/i;
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV'];
  const $t = s => document.querySelector(s);
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

  let st = {cfg: {type: 'summative', n: 20, mix: '60-30-10', sets: false, title: ''}, sel: {}, test: null};
  let view = 'A';
  function readStore() { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o === 'object') { if (o.cfg) Object.assign(st.cfg, o.cfg); if (o.sel && typeof o.sel === 'object') st.sel = o.sel; if (o.test && o.test.items) st.test = o.test; } } catch (e) {} }
  function persist() { try { const keys = Object.keys(st.sel); if (keys.length > 40) keys.slice(0, keys.length - 40).forEach(k => delete st.sel[k]); localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  const gst = () => `${S.grade}|${S.subject}|${S.term}`;
  const comp = id => compById(id);
  const filOf = c => typeof isFil === 'function' && isFil({comp: c});
  function why(c) {
    if (!c.sk || !SK[c.sk]) return 'Template only: no ready items';
    if (c.sk === 'e_task') return 'Performance task: check it with its rubric, not a written test';
    if (SK[c.sk].practical) return 'Hands-on skill: not for a written test';
    return '';
  }
  /* Days for a competency from its Budget of Work label: "(10 days)", or 5 days per listed week, shared by the competencies with the same label. */
  function defaultDays(c, list) {
    const lab = String(c.w || ''), share = list.filter(x => String(x.w) === lab).length || 1;
    const dm = lab.match(/\((\d+)\s*days?\)/i), r = wkRange(lab);
    const days = dm ? +dm[1] : r ? (r[1] - r[0] + 1) * 5 : 0;
    return days ? Math.max(1, Math.round(days / share)) : 1;
  }
  function selFor(list) {
    const k = gst();
    if (!st.sel[k]) {
      const w = (+S.term === termNow(new Date())) ? weekNow(S.term, new Date()) : null;
      const byWeek = list.some(c => wkRange(c.w));
      const o = {};
      list.filter(c => !why(c)).forEach(c => { const r = wkRange(c.w); o[c.id] = {on: !(byWeek && w != null && r && r[0] > w), d: defaultDays(c, list)}; });
      st.sel[k] = o;
    }
    return st.sel[k];
  }

  /* ---------- item pools ---------- */
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % 1e9; }
  /* Items of one competency and level, distinct, without items that need something not printed.
     One reading text per competency: pid fixes it (null = take the first one found). */
  /* Same question and same answer with the choices in another order = the same item. */
  function same(c, it, q) { if (it.p && it.p.alt) return q; let a = ''; try { a = String((itemAns(c, it) || {}).a || ''); } catch (e) {} return q.replace(/\s*\(a\)[\s\S]*$/, '') + '\u0002' + a.replace(/^\([a-z]\)\s*/, ''); }
  function pool(c, lv, seed, pid) {
    let its = [];
    try { its = makeItems(c, lv, 30, (seed + hash(c.id + lv)) % 1e9); } catch (e) { its = []; }
    const out = [], seen = new Set();
    for (const it of its) {
      let q = ''; try { q = itemText(c, it); } catch (e) { continue; }
      if (!q || NEEDS_MORE.test(q) || (it.p && it.p.hands)) continue;
      if (it.p && it.p.alt) q = q.replace(/  \(a\)[\s\S]*$/, '') + '\u0001' + it.p.alt;   /* figure items: same words, different figure (options left out) */
      const id = same(c, it, q); if (seen.has(id)) continue;
      const ip = it.p && it.p.pid;
      if (ip) { if (typeof PASS === 'undefined' || !PASS.find(x => x.id === ip)) continue; if (pid && ip !== pid) continue; pid = pid || ip; }
      seen.add(id); out.push({p: it.p, q, id});
    }
    return {items: out, pid: pid || null};
  }
  function pools(c, seed, pid) { const o = {}; LV.forEach(l => { const r = pool(c, l, seed, pid); o[l] = r.items; pid = r.pid; }); return {pools: o, pid}; }
  /* Fill one set: the counts per competency and level, no question twice in the set, items of the other set last. */
  function fillSet(parts, seed, avoid, backup) {
    const out = [], seen = new Set();
    parts.forEach(pt => {
      const c = comp(pt.cid); if (!c) return;
      const P = pools(c, seed, pt.pid).pools, P2 = avoid ? pools(c, seed + 104729, pt.pid).pools : null;
      LV.forEach(l => {
        const k = pt.k[l]; if (!k) return;
        let src = P[l].concat(P2 ? P2[l] : []);
        const fresh = src.filter(x => !seen.has(x.id) && !(avoid && avoid.has(x.id))), old = src.filter(x => !seen.has(x.id) && avoid && avoid.has(x.id));
        const take = []; const add = x => { if (take.length < k && !seen.has(x.id)) { take.push(x); seen.add(x.id); } };
        fresh.forEach(add); old.forEach(add);
        if (take.length < k && backup) backup.filter(it => it.cid === pt.cid && it.lv === l).forEach(it => { try { const q0 = itemText(c, it), q = it.p && it.p.alt ? q0.replace(/  \(a\)[\s\S]*$/, '') + '\u0001' + it.p.alt : q0; add({p: it.p, q, id: same(c, it, q)}); } catch (e) {} });
        take.forEach(x => out.push({cid: pt.cid, lv: l, p: x.p}));
      });
    });
    return out;
  }
  const texts = list => new Set(list.map(it => { try { const c = comp(it.cid), q = itemText(c, it); return same(c, it, it.p && it.p.alt ? q.replace(/  \(a\)[\s\S]*$/, '') + '\u0001' + it.p.alt : q); } catch (e) { return ''; } }));
  /* The counts per competency and level that a set actually has (Set B and new items follow Set A). */
  function countsOf(T) { return T.parts.map(pt => { const k = {F: 0, C: 0, E: 0}; T.items.A.forEach(it => { if (it.cid === pt.cid) k[it.lv]++; }); return Object.assign({}, pt, {k}); }); }
  function makeSets(T, seed) {
    T.items = {A: fillSet(T.parts, seed)};
    T.parts = countsOf(T).filter(p => p.k.F + p.k.C + p.k.E > 0);
    if (T.sets > 1) T.items.B = fillSet(T.parts, seed + 7919, texts(T.items.A), T.items.A);
  }

  /* ---------- allocation: days → items per competency → Easy / Average / Difficult ---------- */
  function largest(quotas, total, min) {
    const n = quotas.map(q => Math.max(min, Math.floor(q)));
    let sum = n.reduce((a, b) => a + b, 0);
    const rem = quotas.map((q, i) => [q - Math.floor(q), i]);
    const up = rem.slice().sort((a, b) => b[0] - a[0]).map(r => r[1]);
    const down = rem.slice().sort((a, b) => a[0] - b[0]).map(r => r[1]);
    for (let k = 0; sum < total && up.length; k++) { n[up[k % up.length]]++; sum++; }
    for (let g = 0; sum > total && g < down.length * 60; g++) { const i = down[g % down.length]; if (n[i] > min) { n[i]--; sum--; } }
    return n;
  }
  function allocate(rows, N, mix) {
    /* rows: [{c, d, avail:{F,C,E}}] → counts per row and level, within what the item bank can give */
    const cap = rows.map(r => LV.reduce((a, l) => a + r.avail[l], 0));
    const D = rows.reduce((a, r) => a + r.d, 0) || 1;
    let n = largest(rows.map(r => N * r.d / D), N, N >= rows.length ? 1 : 0);
    for (let pass = 0; pass < 6; pass++) {             /* move items a competency cannot fill to the others, by weight */
      let extra = 0; n = n.map((v, i) => { if (v > cap[i]) { extra += v - cap[i]; return cap[i]; } return v; });
      if (!extra) break;
      const room = rows.map((r, i) => cap[i] > n[i] ? r.d : 0), R = room.reduce((a, b) => a + b, 0);
      if (!R) break;
      const add = largest(room.map(x => extra * x / R), extra, 0); n = n.map((v, i) => v + add[i]);
    }
    const target = largest(mix.map(m => N * m), N, 0), col = [0, 0, 0];
    const cells = rows.map((r, i) => { const q = mix.map(m => n[i] * m), f = q.map(Math.floor); f.forEach((v, l) => col[l] += v); return {q, f, left: n[i] - f.reduce((a, b) => a + b, 0)}; });
    const fr = []; cells.forEach((c, i) => c.q.forEach((q, l) => fr.push([q - Math.floor(q), i, l]))); fr.sort((a, b) => b[0] - a[0]);
    for (const [, i, l] of fr) if (cells[i].left > 0 && col[l] < target[l]) { cells[i].f[l]++; cells[i].left--; col[l]++; }
    for (const [, i, l] of fr) if (cells[i].left > 0) { cells[i].f[l]++; cells[i].left--; col[l]++; }
    return rows.map((r, i) => {                         /* a level the bank cannot fill borrows from the nearest level of the same competency */
      const k = cells[i].f.slice(); const av = LV.map(l => r.avail[l]);
      for (let l = 0; l < 3; l++) while (k[l] > av[l]) { const to = [1, l === 0 ? 2 : 0, l === 2 ? 0 : 2].find(j => j !== l && k[j] < av[j]); if (to == null) { k[l] = av[l]; break; } k[l]--; k[to]++; }
      return {F: k[0], C: k[1], E: k[2]};
    });
  }

  function makeTest() {
    const list = listFor(S), sel = selFor(list);
    const chosen = list.filter(c => !why(c) && sel[c.id] && sel[c.id].on && +sel[c.id].d > 0);
    if (!chosen.length) { status('Choose at least one competency.'); return; }
    const N = +st.cfg.n, mix = MIXES[st.cfg.mix] || MIXES['60-30-10'], seed = (Date.now() % 1e9) | 0;
    const rows = chosen.map(c => { const r = pools(c, seed, null); return {c, d: +sel[c.id].d, pid: r.pid, pools: r.pools, avail: {F: r.pools.F.length, C: r.pools.C.length, E: r.pools.E.length}}; });
    const empty = rows.filter(r => !(r.avail.F + r.avail.C + r.avail.E)).map(r => shortTitle(r.c.title));
    for (let i = rows.length - 1; i >= 0; i--) if (!(rows[i].avail.F + rows[i].avail.C + rows[i].avail.E)) rows.splice(i, 1);
    if (!rows.length) { status('These competencies have no items that fit a written test. Choose others.'); return; }
    const counts = allocate(rows, N, mix);
    const T = {g: S.grade, subj: S.subject, t: +S.term, type: st.cfg.type, title: st.cfg.title || defaultTitle(), n: N, mix: st.cfg.mix, seed, sets: st.cfg.sets ? 2 : 1, made: new Date().toISOString(),
      parts: rows.map((r, i) => ({cid: r.c.id, d: r.d, pid: r.pid, k: counts[i]})).filter(p => p.k.F + p.k.C + p.k.E > 0)};
    makeSets(T, seed);
    const items = T.items, sets = Object.keys(items);
    const got = items.A.length;
    st.test = T;
    view = 'A'; persist(); render();
    window.gpTrack && gpTrack('test_made', {grade: S.grade, subject: S.subject});
    status((empty.length ? `Left out (no written-test items): ${empty.join('; ')}. ` : '') + (got < N ? `Made ${got} items: the item bank for these competencies has only ${got}. Add competencies or choose fewer items.` : `Test ready: ${got} items${sets.length > 1 ? ' in Set A and Set B' : ''}. Review every item, then download.`));
    const out = $t('#tpOut'); if (out) out.scrollIntoView({behavior: 'smooth', block: 'start'});
  }
  function swap(set, idx) {
    const T = st.test, it = T.items[set][idx], c = comp(it.cid); if (!c) return;
    const have = texts(T.items[set]), pt = T.parts.find(p => p.cid === it.cid);
    const cand = pool(c, it.lv, (Date.now() % 1e9) | 0, pt && pt.pid).items.filter(x => !have.has(x.id));
    if (!cand.length) { toast('No other item of this kind. Edit it in the Word file.'); return; }
    T.items[set][idx] = {cid: it.cid, lv: it.lv, p: cand[0].p}; persist(); render();
  }

  /* ---------- content shared by the screen, Word and PDF ---------- */
  function defaultTitle() { const c = listFor(S)[0]; const ty = TYPES[st.cfg.type] || TYPES.summative; return (c && filOf(c)) ? ty.fil : ty.en; }
  function words(T) {
    const c0 = comp(T.parts[0] && T.parts[0].cid), fl = !!(c0 && filOf(c0));
    return fl ? {fl, name: 'Pangalan', sec: 'Baitang at Pangkat', date: 'Petsa', score: 'Iskor', dir: 'Panuto', key: 'Susi sa Pagwawasto', tos: 'Talahanayan ng Ispesipikasyon', comp: 'Kasanayang Pampagkatuto', days: 'Bilang ng Araw', items: 'Bilang ng Aytem', lv: ['Madali (Pag-alala, Pag-unawa)', 'Katamtaman (Paglalapat)', 'Mahirap (Pagsusuri, Pagtataya, Paglikha)'], total: 'Kabuuan', read: (a, b) => `Basahin ang teksto. Pagkatapos, sagutin ang bilang ${a}–${b}.`, set: 'Set', term: 'Termino', prep: 'Inihanda ni', chk: 'Sinuri ni', ans: 'Sagot', placement: 'Kinalalagyan ng aytem'}
      : {fl, name: 'Name', sec: 'Grade & Section', date: 'Date', score: 'Score', dir: 'Directions', key: 'Answer Key', tos: 'Table of Specifications', comp: 'Learning competency', days: 'No. of days', items: 'No. of items', lv: ['Easy (Remembering, Understanding)', 'Average (Applying)', 'Difficult (Analyzing, Evaluating, Creating)'], total: 'Total', read: (a, b) => `Read the text. Then answer items ${a}–${b}.`, set: 'Set', term: 'Term', prep: 'Prepared by', chk: 'Checked by', ans: 'Answer', placement: 'Item placement'};
  }
  const subjTitle = T => `${subjLabel(T.subj, T.g)} ${T.g}`;
  const titleOf = (T, W) => `${T.title} ${W.fl ? 'sa' : 'in'} ${subjTitle(T)}`;
  function ranges(nums) { const out = []; let a = null, b = null; nums.forEach(n => { if (a == null) { a = b = n; } else if (n === b + 1) b = n; else { out.push(a === b ? `${a}` : `${a}–${b}`); a = b = n; } }); if (a != null) out.push(a === b ? `${a}` : `${a}–${b}`); return out.join(', '); }
  /* TOS rows from the actual items of Set A (Set B has the same layout). */
  function tos(T) {
    const D = T.parts.reduce((a, p) => a + p.d, 0) || 1, N = T.items.A.length;
    const pcts = largest(T.parts.map(p => 100 * p.d / D), 100, 0);
    const rows = T.parts.map((p, i) => {
      const c = comp(p.cid), nums = {F: [], C: [], E: []};
      T.items.A.forEach((it, j) => { if (it.cid === p.cid) nums[it.lv].push(j + 1); });
      return {no: i + 1, comp: c ? shortTitle(c.title) : p.cid, d: p.d, pct: pcts[i], n: nums.F.length + nums.C.length + nums.E.length, lv: LV.map(l => ranges(nums[l])), cnt: LV.map(l => nums[l].length)};
    });
    const tot = LV.map((l, k) => rows.reduce((a, r) => a + r.cnt[k], 0));
    return {rows, tot, N, D};
  }
  /* Parts of the test paper: one part per competency, with its directions (and its reading text when items need one). */
  function paper(T, set) {
    const out = []; let n = 0;
    T.parts.forEach((p, pi) => {
      const c = comp(p.cid); if (!c) return;
      const its = T.items[set].filter(it => it.cid === p.cid);
      if (!its.length) return;
      const first = n + 1, rows = its.map(it => { n++; let q = '', a = '', meta = {}; try { q = itemText(c, it); } catch (e) {} try { const r = itemAns(c, it); a = r && r.a != null ? r.a : ''; } catch (e) {} try { meta = itemMeta(c, it); } catch (e) {} return {n, q, a, meta, fig: it.p && it.p.fig || null, alt: it.p && it.p.alt || '', lv: it.lv, idx: T.items[set].indexOf(it)}; });
      const pidIt = its.find(it => it.p && it.p.pid), P = pidIt && typeof PASS !== 'undefined' ? PASS.find(x => x.id === pidIt.p.pid) : null;
      out.push({roman: ROMAN[out.length] || String(out.length + 1), instr: instrOf(c) || 'Answer each item.', passage: P ? {title: P.title, text: P.text, a: first, b: n} : null, rows});
    });
    return out;
  }
  function headerLines(T, set, W) {
    const d = schoolGet(), out = [];
    if (d.school) out.push(d.school + (d.schoolId ? ` (School ID: ${d.schoolId})` : ''));
    const dr = [d.division, d.region].filter(Boolean).join(' · '); if (dr) out.push(dr);
    return {school: out, title: `${titleOf(T, W)}${T.items.B ? ` · ${W.set} ${set}` : ''}`, sub: `${W.term} ${T.t} · SY 2026–2027`};
  }

  /* ---------- screen ---------- */
  function status(t) { const el = $t('#tpStatus'); if (el) el.textContent = t; }
  function render() {
    const box = $t('#tpBody'); if (!box) return;
    const list = typeof listFor === 'function' ? listFor(S) : [];
    const ready = list.filter(c => !why(c));
    const head = `<p class="note">For <b>Grade ${E(S.grade)} · ${E(subjLabel(S.subject, S.grade))} · Term ${E(S.term)}</b>. <a href="#step1">Change in step 1 above</a>.</p>`;
    if (!ready.length) { box.innerHTML = head + `<p class="hint">GuroPrep has no ready items for this grade, subject and term yet, so it cannot make a test here. Choose another subject in step 1.</p>`; return; }
    const sel = selFor(list), c0 = ready[0], fl = filOf(c0);
    const w = (+S.term === termNow(new Date())) ? weekNow(S.term, new Date()) : null, byWeek = list.some(c => wkRange(c.w));
    let lastW = null, rowsHtml = '';
    list.forEach(c => {
      if (c.w !== lastW) { lastW = c.w; rowsHtml += `<div class="wk">${/^\d/.test(String(c.w)) ? (/[–-]/.test(String(c.w)) ? 'Weeks ' : 'Week ') : ''}${E(c.w)}</div>`; }
      const y = why(c), s = sel[c.id];
      rowsHtml += y ? `<div class="tp-c off"><span>${E(shortTitle(c.title))}</span> <span class="note">· ${E(y)}</span></div>`
        : `<label class="tp-c"><input type="checkbox" data-c="${E(c.id)}" ${s && s.on ? 'checked' : ''}> <span>${E(shortTitle(c.title))}</span> <span class="tp-d">days <input type="number" min="0" max="60" data-d="${E(c.id)}" value="${s ? s.d : 1}"></span></label>`;
    });
    const typeChips = Object.entries(TYPES).map(([k, v]) => `<button type="button" class="chip${st.cfg.type === k ? ' on' : ''}" data-type="${k}">${E(fl ? v.fil : v.en)}</button>`).join('');
    const sizeChips = SIZES.map(n => `<button type="button" class="chip${+st.cfg.n === n ? ' on' : ''}" data-n="${n}">${n}</button>`).join('');
    const mixChips = Object.keys(MIXES).map(k => `<button type="button" class="chip${st.cfg.mix === k ? ' on' : ''}" data-mix="${k}">${k.replace(/-/g, ' · ')}</button>`).join('');
    const nOn = ready.filter(c => sel[c.id] && sel[c.id].on).length;
    box.innerHTML = head +
      `<div class="lbl">Kind of test</div><div class="chips">${typeChips}</div>
      <label><div class="lbl">Title on the test</div><input type="text" id="tpTitle" maxlength="80" style="width:100%" placeholder="${E(defaultTitle())}" value="${E(st.cfg.title)}"></label>
      <div class="lbl">Number of items</div><div class="chips">${sizeChips}</div>
      <div class="lbl">Easy · Average · Difficult (%)</div><div class="chips">${mixChips}</div>
      <label class="tp-sets"><input type="checkbox" id="tpSets" ${st.cfg.sets ? 'checked' : ''}> Make Set A and Set B (different items, same TOS)</label>
      <div class="lbl">Competencies covered <span class="note">(${nOn} chosen · days set the weight in the TOS; change them to match your teaching)</span></div>
      <div class="chips tp-pre">${byWeek && w != null ? `<button type="button" class="btn small ghost" data-pre="upto">Weeks 1 to ${w} (up to this week)</button>` : ''}<button type="button" class="btn small ghost" data-pre="all">All in Term ${E(S.term)}</button><button type="button" class="btn small ghost" data-pre="none">None</button></div>
      <div class="tp-list">${rowsHtml}</div>
      <button type="button" class="btn big" id="tpMake">Make test and TOS</button>
      <p class="note">Items come from GuroPrep's ready item banks: Foundation items count as Easy, Core as Average, Extension as Difficult. Read every item and adjust before you give the test. Performance tasks and hands-on skills are not included.</p>
      <p id="tpStatus" role="status" class="note"></p><div id="tpOut"></div>`;
    box.querySelectorAll('[data-type]').forEach(b => b.onclick = () => { st.cfg.type = b.dataset.type; st.cfg.n = TYPES[st.cfg.type].n; st.cfg.title = ''; persist(); render(); });
    box.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { st.cfg.n = +b.dataset.n; persist(); render(); });
    box.querySelectorAll('[data-mix]').forEach(b => b.onclick = () => { st.cfg.mix = b.dataset.mix; persist(); render(); });
    $t('#tpTitle').oninput = e => { st.cfg.title = e.target.value.slice(0, 80); persist(); };
    $t('#tpSets').onchange = e => { st.cfg.sets = e.target.checked; persist(); };
    box.querySelectorAll('[data-c]').forEach(i => i.onchange = () => { sel[i.dataset.c].on = i.checked; persist(); render(); });
    box.querySelectorAll('[data-d]').forEach(i => i.onchange = () => { const v = Math.max(0, Math.min(60, Math.round(+i.value || 0))); sel[i.dataset.d].d = v; i.value = v; persist(); });
    box.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { const how = b.dataset.pre; ready.forEach(c => { const r = wkRange(c.w); sel[c.id].on = how === 'all' || (how === 'upto' && r && r[0] <= w); }); persist(); render(); });
    $t('#tpMake').onclick = makeTest;
    renderOut();
  }
  function renderOut() {
    const out = $t('#tpOut'), T = st.test; if (!out) return;
    if (!T || T.g !== S.grade || T.subj !== S.subject || +T.t !== +S.term || !T.parts.every(p => comp(p.cid))) { out.innerHTML = ''; return; }
    const W = words(T), sets = Object.keys(T.items), tb = tos(T);
    if (!sets.includes(view) && view !== 'key' && view !== 'tos') view = 'A';
    const tabs = sets.map(s => `<button type="button" class="tab${view === s ? ' on' : ''}" data-v="${s}">${sets.length > 1 ? 'Test · Set ' + s : 'Test'}</button>`).join('') +
      `<button type="button" class="tab${view === 'key' ? ' on' : ''}" data-v="key">Answer key</button><button type="button" class="tab${view === 'tos' ? ' on' : ''}" data-v="tos">TOS</button>`;
    let body = '';
    if (view === 'tos') {
      body = `<div class="tp-scroll"><table class="key tp-tos"><thead><tr><th>#</th><th>${E(W.comp)}</th><th>${E(W.days)}</th><th>%</th><th>${E(W.items)}</th>${W.lv.map(x => `<th>${E(x)}</th>`).join('')}</tr></thead><tbody>` +
        tb.rows.map(r => `<tr><td>${r.no}</td><td>${E(r.comp)}</td><td>${r.d}</td><td>${r.pct}%</td><td>${r.n}</td>${r.lv.map(x => `<td>${E(x || '–')}</td>`).join('')}</tr>`).join('') +
        `<tr class="tp-tot"><td></td><td>${E(W.total)}</td><td>${tb.D}</td><td>100%</td><td>${tb.N}</td>${tb.tot.map(x => `<td>${x} (${tb.N ? Math.round(100 * x / tb.N) : 0}%)</td>`).join('')}</tr></tbody></table></div>`;
    } else if (view === 'key') {
      body = sets.map(s => `<h4>${E(W.key)}${sets.length > 1 ? ' · ' + W.set + ' ' + s : ''}</h4><ol class="tp-key">` + paper(T, s).flatMap(p => p.rows).map(r => `<li value="${r.n}">${E(r.a)}</li>`).join('') + '</ol>').join('');
    } else {
      const h = headerLines(T, view, W);
      body = `<div class="tp-paper">${h.school.map(x => `<p class="tp-c1">${E(x)}</p>`).join('')}<p class="tp-c1"><b>${E(h.title)}</b></p><p class="tp-c1 note">${E(h.sub)}</p>
        <p>${E(W.name)}: ____________________ &nbsp; ${E(W.sec)}: ____________ &nbsp; ${E(W.date)}: ________ &nbsp; ${E(W.score)}: ____ / ${T.items[view].length}</p>` +
        paper(T, view).map(p => `<h4>${p.roman}. ${E(W.dir)}: ${E(p.instr)}</h4>${p.passage ? `<div class="hint"><b>${E(p.passage.title)}</b><br>${E(p.passage.text).replace(/\n/g, '<br>')}<br><i>${E(W.read(p.passage.a, p.passage.b))}</i></div>` : ''}` +
          p.rows.map(r => `<div class="tp-q"><span>${r.n}. ${E(r.q).replace(/\n/g, '<br>')}${r.fig && window.GPFIG ? `<span class="figbox">${GPFIG.svg(r.fig)}</span>` : ''}</span><button type="button" class="btn small ghost" title="Change this item" data-swap="${r.idx}">↻</button></div>`).join('')).join('') + '</div>';
    }
    out.innerHTML = `<div class="tabs" role="tablist">${tabs}</div>${body}
      <div class="tp-dl"><button type="button" class="btn" data-dl="docx">⬇ Word: TOS, test and answer key</button> <button type="button" class="btn ghost" data-dl="paper">⬇ PDF: test paper</button> <button type="button" class="btn ghost" data-dl="teacher">⬇ PDF: TOS and answer key</button> <button type="button" class="btn small ghost" id="tpAgain">↻ New items, same TOS</button></div>
      <p class="hint" id="tpAfter" hidden>📊 <b>Saved for after the test.</b> When you have checked the papers, come back to <button type="button" class="linkbtn" id="tpItems">Item analysis &amp; MPS</button>: type how many got each item right and see what to reteach. Use the same phone or computer.</p>
      <p class="note">Name, school and "Prepared by / Checked by" come from <a href="#mySchool" data-school>My school details</a> (saved on this device only).</p>`;
    out.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { view = b.dataset.v; renderOut(); });
    out.querySelectorAll('[data-swap]').forEach(b => b.onclick = () => swap(view, +b.dataset.swap));
    out.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => download(b.dataset.dl));
    out.querySelector('[data-school]').onclick = e => { e.preventDefault(); if (typeof showSchoolForm === 'function') showSchoolForm(); };
    $t('#tpItems').onclick = () => { if (window.gpItems) gpItems.open(gpItems.remember(st.test)); };
    $t('#tpAgain').onclick = () => {
      const T2 = st.test, before = T2.parts.map(p => LV.map(l => p.k[l]).join()).join('|');
      T2.sets = Object.keys(T2.items).length; makeSets(T2, (Date.now() % 1e9) | 0);
      persist(); renderOut();
      toast(T2.parts.map(p => LV.map(l => p.k[l]).join()).join('|') === before ? 'New items with the same TOS' : 'New items. The item bank had fewer items for some parts: check the TOS.');
    };
  }

  /* ---------- Word ---------- */
  function cell(text, w, o = {}) { return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${o.shade ? '<w:shd w:val="clear" w:color="auto" w:fill="E8F0EC"/>' : ''}</w:tcPr>` + String(text).split('\n').map(t => `<w:p><w:pPr><w:spacing w:before="20" w:after="20"/>${o.center ? '<w:jc w:val="center"/>' : ''}</w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${o.b ? '<w:b/>' : ''}<w:sz w:val="${o.sz || 18}"/></w:rPr><w:t xml:space="preserve">${x(t)}</w:t></w:r></w:p>`).join('') + '</w:tc>'; }
  function tosDocx(T, W, width) {
    const tb = tos(T), fix = [420, 2640, 700, 720, 720], lvW = Math.floor((width - fix.reduce((a, b) => a + b, 0)) / 3);
    const ws = fix.concat([lvW, lvW, width - fix.reduce((a, b) => a + b, 0) - 2 * lvW]);
    const bd = '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(k => `<w:${k} w:val="single" w:sz="4" w:space="0" w:color="808080"/>`).join('') + '</w:tblBorders>';
    const row = (cells, hdr) => `<w:tr>${hdr ? '<w:trPr><w:tblHeader/></w:trPr>' : ''}${cells.join('')}</w:tr>`;
    const hd = ['#', W.comp, W.days, '%', W.items, ...W.lv].map((t, i) => cell(t, ws[i], {b: 1, shade: 1, center: i !== 1, sz: 16}));
    const body = tb.rows.map(r => row([cell(r.no, ws[0], {center: 1}), cell(r.comp, ws[1]), cell(r.d, ws[2], {center: 1}), cell(r.pct + '%', ws[3], {center: 1}), cell(r.n, ws[4], {center: 1}), ...r.lv.map((t, k) => cell(t ? `${t}\n(${r.cnt[k]})` : '–', ws[5 + k], {center: 1}))]));
    const tot = row([cell('', ws[0]), cell(W.total, ws[1], {b: 1}), cell(tb.D, ws[2], {b: 1, center: 1}), cell('100%', ws[3], {b: 1, center: 1}), cell(tb.N, ws[4], {b: 1, center: 1}), ...tb.tot.map((t, k) => cell(`${t} (${tb.N ? Math.round(100 * t / tb.N) : 0}%)`, ws[5 + k], {b: 1, center: 1}))]);
    return `<w:tbl><w:tblPr><w:tblW w:w="${width}" w:type="dxa"/>${bd}<w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${ws.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${row(hd, 1)}${body.join('')}${tot}</w:tbl>`;
  }
  function signLines(W) {
    const d = schoolGet(), L = '______________________________';
    return [[W.prep, d.teacher, W.fl ? 'Guro' : 'Teacher'], [W.chk, d.checker, d.checkerPos || (W.fl ? 'Master Teacher / Punong-guro' : 'Master Teacher / School Head')]]
      .map(([lab, name, pos]) => `${lab}: ${L}  ${name ? name + (pos ? ', ' + pos : '') : '(' + pos + ')'}`);
  }
  async function docx(T) {
    if (!window.JSZip) { toast('Word tool did not load. Check your internet connection and reload.'); return null; }
    const W = words(T), pg = {short: [12240, 15840], long: [12240, 18720], a4: [11906, 16838]}[S.paper] || [12240, 15840], width = pg[0] - 2160;
    const ctr = (t, o = {}) => para(t, o).replace('</w:pPr>', '<w:jc w:val="center"/></w:pPr>');
    const body = [], figs = [];
    const top = (set, what) => { const h = headerLines(T, set, W); h.school.forEach(s => body.push(ctr(s, {sz: 20}))); body.push(ctr(what || h.title, {b: 1, sz: 28, before: 60}), ctr(what ? h.title : h.sub, {sz: 20})); };
    top('A', W.tos);
    body.push(tosDocx(T, W, width), para(' '));
    signLines(W).forEach(s => body.push(para(s, {before: 120})));
    Object.keys(T.items).forEach(set => {
      body.push(PB); top(set);
      body.push(para(`${W.name}: ________________________   ${W.sec}: ____________   ${W.date}: ________   ${W.score}: ____ / ${T.items[set].length}`, {before: 160}));
      paper(T, set).forEach(p => {
        body.push(para(`${p.roman}. ${W.dir}: ${p.instr}`, {b: 1, before: 200}));
        if (p.passage) { body.push(para(p.passage.title, {b: 1, before: 80})); String(p.passage.text).split('\n').forEach(t => body.push(para(t))); body.push(para(W.read(p.passage.a, p.passage.b), {i: 1})); }
        p.rows.forEach(r => { String(`${r.n}. ${r.q}`).split('\n').forEach((t, j) => body.push(para(t, {before: j ? 0 : 100}))); if (r.fig && window.GPFIG) { const fg = GPFIG.docx(r.fig, figs.length + 1, 440); figs.push(fg); body.push(fg.xml); } if (r.meta.nl && typeof fmt === 'function') body.push(para(`     ${fmt(r.meta.nl.lo)} ———————— ${fmt((r.meta.nl.lo + r.meta.nl.hi) / 2)} ———————— ${fmt(r.meta.nl.hi)}`)); if (r.meta.work) body.push(para(' ')); if (!r.meta.noLine) body.push(para(`     ${W.ans}: ______________________`)); });
      });
    });
    Object.keys(T.items).forEach(set => {
      body.push(PB, para(`${W.key} · ${titleOf(T, W)}${T.items.B ? ` · ${W.set} ${set}` : ''}`, {b: 1, sz: 26}));
      paper(T, set).forEach(p => p.rows.forEach(r => body.push(para(`${r.n}.  ${r.a}`))));
    });
    const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${body.join('')}<w:sectPr><w:footerReference w:type="default" r:id="rIdFt1"/><w:pgSz w:w="${pg[0]}" w:h="${pg[1]}"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const z = new JSZip();
    z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>');
    z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    z.file('word/document.xml', doc);
    z.file('word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdFt1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>');
    z.file('word/footer1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:color w:val="647C72"/><w:sz w:val="15"/></w:rPr><w:t xml:space="preserve">' + x(GP_TAG) + '</w:t></w:r></w:p></w:ftr>');
    if (figs.length && window.GPFIG) await GPFIG.addToZip(z, figs);
    return z.generateAsync({type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  }

  /* ---------- PDF ---------- */
  function pdf(T, what) {
    const J = pdfLib(); if (!J) return null;
    const W = words(T), pp = PAPERS[S.paper] || PAPERS.short, doc = new J({unit: 'pt', format: [pp.w, pp.h]});
    const M = 44, Wd = pp.w - 2 * M; let y = M; doc.setLineHeightFactor(1.3);
    const page = () => { doc.addPage(); y = M; };
    const put = (text, size, style, o = {}) => { doc.setFont(PF(), style); doc.setFontSize(size); const lines = doc.splitTextToSize(safe(String(text)), Wd - (o.ind || 0)); const h = lines.length * size * 1.3; y += o.before || 0; if (y + h > pp.h - M) page(); if (o.center) lines.forEach((ln, k) => doc.text(ln, (pp.w - doc.getTextWidth(ln)) / 2, y + size + k * size * 1.3)); else doc.text(lines, M + (o.ind || 0), y + size); y += h; };
    const top = (set, what2) => { const h = headerLines(T, set, W); h.school.forEach(s => put(s, 10, 'normal', {center: 1})); put(what2 || h.title, 13.5, 'bold', {center: 1, before: 4}); put(what2 ? h.title : h.sub, 10, 'normal', {center: 1}); y += 6; };
    let first = true;
    const newSection = () => { if (!first) page(); first = false; };
    if (what === 'teacher') {
      newSection(); top('A', W.tos);
      const tb = tos(T), cols = [18, 0, 40, 34, 38, 0, 0, 0], lvW = 78; cols[5] = cols[6] = cols[7] = lvW; cols[1] = Wd - cols.reduce((a, b) => a + b, 0);
      const drawRow = (vals, bold, shade) => {
        doc.setFont(PF(), bold ? 'bold' : 'normal'); doc.setFontSize(8);
        const cells = vals.map((v, i) => doc.splitTextToSize(safe(String(v)), cols[i] - 6)); const h = Math.max(...cells.map(c => c.length)) * 8 * 1.25 + 6;
        if (y + h > pp.h - M) { page(); }
        let x0 = M; cells.forEach((ln, i) => { if (shade) { doc.setFillColor(232, 240, 236); doc.rect(x0, y, cols[i], h, 'F'); } doc.setDrawColor(128); doc.rect(x0, y, cols[i], h); doc.text(ln, x0 + 3, y + 10); x0 += cols[i]; });
        y += h;
      };
      drawRow(['#', W.comp, W.days, '%', W.items, ...W.lv], 1, 1);
      tb.rows.forEach(r => drawRow([r.no, r.comp, r.d, r.pct + '%', r.n, ...r.lv.map((t, k) => t ? `${t} (${r.cnt[k]})` : '–')]));
      drawRow(['', W.total, tb.D, '100%', tb.N, ...tb.tot.map(t => `${t} (${tb.N ? Math.round(100 * t / tb.N) : 0}%)`)], 1);
      y += 10; signLines(W).forEach(s => put(s, 10, 'normal', {before: 8}));
      Object.keys(T.items).forEach(set => { newSection(); put(`${W.key} · ${titleOf(T, W)}${T.items.B ? ` · ${W.set} ${set}` : ''}`, 13, 'bold'); y += 4; paper(T, set).forEach(p => p.rows.forEach(r => put(`${r.n}.  ${r.a}`, 10.5, 'normal', {before: 2}))); });
    } else {
      Object.keys(T.items).forEach(set => {
        newSection(); top(set);
        put(`${W.name}: ______________________   ${W.sec}: ___________   ${W.date}: _______   ${W.score}: ____ / ${T.items[set].length}`, 10.5, 'normal', {before: 2});
        paper(T, set).forEach(p => {
          put(`${p.roman}. ${W.dir}: ${p.instr}`, 11, 'bold', {before: 10});
          if (p.passage) { put(p.passage.title, 11, 'bold', {before: 4}); String(p.passage.text).split('\n').forEach(t => put(t, 10.5, 'normal', {before: 2})); put(W.read(p.passage.a, p.passage.b), 10.5, 'italic', {before: 3}); }
          p.rows.forEach(r => { put(`${r.n}. ${r.q}`, 11, 'normal', {before: 6}); if (r.fig && window.GPFIG) { const fz = GPFIG.size(r.fig), fs2 = Math.min(1, (Wd - 28) / fz.w); if (y + fz.h * fs2 + 8 > pp.h - M) page(); GPFIG.pdf(doc, r.fig, M + 14, y + 4, Wd - 28); y += fz.h * fs2 + 8; } if (r.meta.nl && typeof fmt === 'function') put(`${fmt(r.meta.nl.lo)} ———— ${fmt((r.meta.nl.lo + r.meta.nl.hi) / 2)} ———— ${fmt(r.meta.nl.hi)}`, 10, 'normal', {ind: 14}); if (r.meta.work) y += 18; if (!r.meta.noLine) put(`${W.ans}: ______________________`, 10.5, 'normal', {ind: 14, before: 2}); });
        });
      });
    }
    if (what === 'practice') { newSection(); put(W.key, 13, 'bold'); y += 4; paper(T, 'A').forEach(p => p.rows.forEach(r => put(`${r.n}.  ${r.a}`, 10.5, 'normal', {before: 2}))); }
    return pdfStamp(doc).output('blob');
  }
  function fileBase(T) { return `G${T.g}-${T.subj}-Term${T.t}-${T.title}`.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70); }
  function giveFile(name, blob) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); toast('Download started: ' + name); }
  async function download(kind) {
    const T = st.test; if (!T) return;
    window.gpTrack && gpTrack('download', {detail: 'test-' + kind});
    if (window.gpItems) { gpItems.remember(T); const n = $t('#tpAfter'); if (n) n.hidden = false; }
    try {
      if (kind === 'docx') { const b = await docx(T); if (b) giveFile(fileBase(T) + '.docx', b); return; }
      if (window.GP_PDF) await GP_PDF.load();
      const b = pdf(T, kind); if (b) giveFile(fileBase(T) + (kind === 'teacher' ? '-TOS-and-key' : '-test') + '.pdf', b);
    } catch (e) { console.error(e); toast('Could not make the file. Please try again.'); }
  }

  /* ---------- wiring ---------- */
  function open() { const d = $t('#testPrep'); return d && d.open; }
  let tm = null;
  function later() { clearTimeout(tm); tm = setTimeout(() => { if (open()) render(); }, 60); }
  function init() {
    const d = $t('#testPrep'); if (!d) return;
    readStore();
    d.addEventListener('toggle', () => { if (d.open) render(); });
    const s1 = $t('#step1'); if (s1) { s1.addEventListener('click', later); s1.addEventListener('change', later); }
    if (d.open) render();
  }
  /* Practice sheet for the competencies to reteach (called by item-analysis.js): easier items first, none from the last test, key on its own page. */
  function practicePdf(o) {
    const J = pdfLib(); if (!J) return null;
    const used = new Set(); if (st.test) Object.keys(st.test.items).forEach(k => texts(st.test.items[k]).forEach(q => used.add(q)));
    const seed = (Date.now() % 1e9) | 0, parts = [], items = [];
    o.cids.forEach(cid => {
      const c = comp(cid); if (!c) return; const r = pools(c, seed, null), got = [], add = (l, n) => { for (const fresh of [true, false]) for (const x of r.pools[l]) { if (n <= 0) return; if (used.has(x.id) === fresh || got.some(y => y.id === x.id)) continue; got.push({id: x.id, cid, lv: l, p: x.p}); n--; } };
      const f = Math.ceil(o.per * .6); add('F', f); add('C', o.per - got.length); if (got.length < o.per) add('F', o.per - got.length);
      if (got.length) { parts.push({cid, d: 1, pid: r.pid, k: {}}); got.forEach(x => items.push({cid, lv: x.lv, p: x.p})); }
    });
    if (!items.length) return null;
    const c0 = comp(parts[0].cid);
    return pdf({g: o.g, subj: o.subj, t: o.t, title: filOf(c0) ? 'Karagdagang Pagsasanay' : 'Reteaching Practice', items: {A: items}, parts}, 'practice');
  }
  window.gpTestBuilder = {render, practicePdf, allocate, tos: () => st.test && tos(st.test)};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
