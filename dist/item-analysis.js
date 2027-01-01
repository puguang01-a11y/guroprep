/* GuroPrep Item analysis & MPS (Classroom tools). After a test, the teacher types how many learners got each item right;
   GuroPrep gives the mean, MPS, mastery level per item and per competency, the competencies to reteach, an Excel report
   (with live formulas), a PDF report and new practice items for the competencies to reteach.
   Tests made with the Test & TOS maker are remembered on this device (key gpItems.v1), so items are already matched to competencies.
   A teacher's own test works too: choose which items belong to which competency (optional).
   No learner names or scores are asked for, and nothing is sent to a server. */
(() => {
  const KEY = 'gpItems.v1', KEEP = 12, MAXN = 100;
  const $i = s => document.querySelector(s);
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const LN = {F: 'Easy', C: 'Average', E: 'Difficult'};
  /* DepEd Bureau of Education Assessment achievement levels for MPS (whole percent). */
  const BANDS = [[96, 'Mastered', 'M'], [86, 'Closely Approximating Mastery', 'CAM'], [66, 'Moving Towards Mastery', 'MTM'], [35, 'Average Mastery', 'AM'], [15, 'Low Mastery', 'LM'], [5, 'Very Low Mastery', 'VLM'], [0, 'Absolutely No Mastery', 'ANM']];
  const band = p => BANDS.find(b => Math.round(p) >= b[0]) || BANDS[6];
  let st = {tests: [], cur: ''}, note = '';
  function readStore() { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && Array.isArray(o.tests)) { st.tests = o.tests.filter(t => t && t.id && Array.isArray(t.map) && t.sets); st.cur = o.cur || ''; } } catch (e) {} }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  const cur = () => st.tests.find(t => t.id === st.cur) || null;
  const hasData = t => Object.values(t.sets).some(s => +s.takers > 0 || s.c.some(v => v !== '' && v != null));
  function add(t) {
    st.tests.unshift(t);
    /* the oldest tests go first; tests with results are kept longer */
    while (st.tests.length > KEEP) { let i = st.tests.length - 1; while (i > 0 && hasData(st.tests[i])) i--; st.tests.splice(i > 0 ? i : st.tests.length - 1, 1); }
    persist();
  }
  const titleC = id => { const c = compById(id); return c ? shortTitle(c.title) : ''; };
  const fullC = id => { const c = compById(id); return c ? String(c.title).replace(/\s+/g, ' ').trim() : ''; };   /* reports show the whole competency */
  const blank = n => ({takers: '', c: Array(n).fill('')});

  /* Called by the Test & TOS maker when a test is downloaded (the version the teacher will print). */
  function remember(T) {
    const map = T.items.A.map(it => ({cid: it.cid, lv: it.lv})), sig = map.map(m => m.cid + m.lv).join() + T.title;
    const id = `${T.made}`, old = st.tests.find(t => t.id === id);
    if (old) { if (old.sig === sig) return id; if (hasData(old)) { old.id += '-' + st.tests.length; if (st.cur === id) st.cur = old.id; } else st.tests.splice(st.tests.indexOf(old), 1); }
    const sets = {}; Object.keys(T.items).forEach(k => sets[k] = blank(map.length));
    add({id, sig, g: T.g, subj: T.subj, t: T.t, title: T.title, made: T.made, map, sets, section: ''});
    return id;
  }
  function ownTest(n) {
    const t = {id: 'own-' + Date.now(), own: true, g: S.grade, subj: S.subject, t: +S.term, title: 'My test', made: new Date().toISOString(), map: Array.from({length: n}, () => ({cid: '', lv: ''})), sets: {A: blank(n)}, section: ''};
    add(t); st.cur = t.id; persist();
  }

  /* ---------- the numbers ---------- */
  function analyse(t) {
    const N = t.map.length, keys = Object.keys(t.sets), errs = [], used = [];
    keys.forEach(k => {
      const s = t.sets[k], tk = +s.takers, any = s.c.some(v => v !== '' && v != null);
      if (!tk && !any) return;
      const lab = keys.length > 1 ? `Set ${k}: ` : '';
      if (!(tk >= 1)) { errs.push(lab + 'type how many learners took the test.'); return; }
      const miss = s.c.map((v, i) => v === '' || v == null ? i + 1 : 0).filter(Boolean), high = s.c.map((v, i) => +v > tk ? i + 1 : 0).filter(Boolean);
      if (miss.length) errs.push(`${lab}no number yet for item${miss.length > 1 ? 's' : ''} ${miss.slice(0, 12).join(', ')}${miss.length > 12 ? '…' : ''}. Type 0 if no one got it right.`);
      if (high.length) errs.push(`${lab}item${high.length > 1 ? 's' : ''} ${high.slice(0, 12).join(', ')}: more correct answers than learners.`);
      used.push(k);
    });
    if (!used.length && !errs.length) errs.push('Type the number of learners and the correct answers per item.');
    if (errs.length) return {errs};
    const takers = used.reduce((a, k) => a + +t.sets[k].takers, 0);
    const items = t.map.map((m, i) => { const ok = used.reduce((a, k) => a + +t.sets[k].c[i], 0); return {n: i + 1, cid: m.cid, lv: m.lv, ok, p: 100 * ok / takers}; });
    const sum = items.reduce((a, x) => a + x.ok, 0), mean = sum / takers, mps = 100 * sum / (takers * N);
    const comps = []; items.forEach(x => { if (!x.cid) return; let c = comps.find(y => y.cid === x.cid); if (!c) comps.push(c = {cid: x.cid, nums: [], ok: 0}); c.nums.push(x.n); c.ok += x.ok; });
    comps.forEach(c => { c.title = titleC(c.cid) || 'Competency'; c.p = 100 * c.ok / (takers * c.nums.length); });
    const setMps = used.map(k => ({k, takers: +t.sets[k].takers, mps: 100 * t.sets[k].c.reduce((a, v) => a + +v, 0) / (+t.sets[k].takers * N)}));
    return {N, takers, items, sum, mean, mps, comps, used, setMps, least: comps.filter(c => c.p < 75).sort((a, b) => a.p - b.p), hard: items.filter(x => x.p < 75).sort((a, b) => a.p - b.p || a.n - b.n)};
  }
  const f1 = v => (Math.round(v * 100) / 100).toString();
  const ranges = nums => { const out = []; let a = null, b = null; nums.forEach(n => { if (a == null) a = b = n; else if (n === b + 1) b = n; else { out.push(a === b ? `${a}` : `${a}–${b}`); a = b = n; } }); if (a != null) out.push(a === b ? `${a}` : `${a}–${b}`); return out.join(', '); };
  function parseNums(s, n) { const out = new Set(); String(s).replace(/\s*[-–—]\s*|\s+to\s+/g, '-').split(/[,;\s]+/).forEach(p => { const m = p.match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/); if (!m) return; for (let k = +m[1]; k <= Math.min(n, +(m[2] || m[1])); k++) if (k >= 1) out.add(k); }); return [...out]; }

  /* ---------- screen ---------- */
  const nameOf = t => `${t.title} · Grade ${t.g} ${subjLabel(t.subj, t.g)} · Term ${t.t}${t.section ? ' · ' + t.section : ''}`;
  const col = p => { const r = Math.round(p); return r >= 86 ? '#1d7a55' : r >= 75 ? '#5c8a2e' : r >= 50 ? '#b7791f' : '#b3261e'; };
  const pct = p => `<b style="color:${col(p)}">${f1(p)}%</b>`;
  function render() {
    const box = $i('#iaBody'); if (!box) return;
    const t = cur();
    const opts = st.tests.map(x => `<option value="${E(x.id)}" ${t && x.id === t.id ? 'selected' : ''}>${E(nameOf(x))} (${x.map.length} items, ${E(String(x.made).slice(0, 10))})${hasData(x) ? ' ✓' : ''}</option>`).join('');
    box.innerHTML = `<p class="note">After the test, type how many learners got each item right. GuroPrep computes the mean, MPS and mastery levels, and shows what to reteach. No names are needed, and the numbers stay on this device.</p>
      <div class="lbl">1. Choose the test</div>
      ${st.tests.length ? `<select id="iaPick" style="width:100%;max-width:100%"><option value="">Choose a test…</option>${opts}</select>` : '<p class="note">Tests that you download from the <a href="#testPrep" data-totest>Test &amp; TOS maker</a> appear here, with items already matched to competencies.</p>'}
      <p style="margin:8px 0">Or a test you made yourself: <input type="number" id="iaN" min="5" max="${MAXN}" value="20" style="width:5em" aria-label="Number of items"> items <button type="button" class="btn small ghost" id="iaOwn">Start with my own test</button></p>
      <div id="iaMain"></div>`;
    const tt = box.querySelector('[data-totest]'); if (tt) tt.onclick = e => { e.preventDefault(); const d = $i('#testPrep'); if (d) { d.open = true; d.scrollIntoView({behavior: 'smooth'}); } };
    const pk = $i('#iaPick'); if (pk) pk.onchange = () => { st.cur = pk.value; note = ''; persist(); render(); };
    $i('#iaOwn').onclick = () => { const n = Math.round(+$i('#iaN').value); if (!(n >= 5 && n <= MAXN)) { toast(`Type a number of items from 5 to ${MAXN}`); return; } note = ''; ownTest(n); render(); };
    if (t) renderTest(t);
  }
  function renderTest(t) {
    const m = $i('#iaMain'), keys = Object.keys(t.sets), many = keys.length > 1, N = t.map.length;
    let mapUi = '';
    if (t.own) {
      const list = listForT(t), rows = []; t.map.forEach((x, i) => { if (!x.cid) return; let r = rows.find(y => y.cid === x.cid); if (!r) rows.push(r = {cid: x.cid, n: []}); r.n.push(i + 1); });
      mapUi = `<details class="hint" ${rows.length ? 'open' : ''}><summary><b>Match items to competencies</b> (optional, shows what to reteach)</summary>
        ${rows.map(r => `<p style="margin:6px 0">Items <b>${ranges(r.n)}</b>: ${E(titleC(r.cid))} <button type="button" class="linkbtn" data-unmap="${E(r.cid)}">Remove</button></p>`).join('')}
        ${list.length ? `<p style="margin:8px 0">Items <input type="text" id="iaNums" placeholder="1-5, 8" style="width:7em"> <select id="iaComp" style="max-width:100%"><option value="">Choose the competency…</option>${list.map(c => `<option value="${E(c.id)}">${E((c.w ? c.w + ' · ' : '') + shortTitle(c.title))}</option>`).join('')}</select> <button type="button" class="btn small ghost" id="iaMap">Match</button></p>` : '<p class="note">No competency list for this grade and subject.</p>'}</details>`;
    }
    const inp = (k, i) => `<input type="number" inputmode="numeric" min="0" max="999" data-s="${k}" data-i="${i}" value="${E(t.sets[k].c[i])}" style="width:4.6em" aria-label="Item ${i + 1}${many ? ' Set ' + k : ''}: learners who got it right">`;
    m.innerHTML = `<label><div class="lbl">Test title</div><input type="text" id="iaTitle" maxlength="80" style="width:100%" value="${E(t.title)}"></label>
      <label><div class="lbl">Class or section</div><input type="text" id="iaSec" maxlength="60" style="width:100%" placeholder="e.g. Grade ${E(t.g)} Sampaguita" value="${E(t.section)}"></label>${mapUi}
      <div class="lbl">2. How many learners took the test?</div>
      <p style="margin:4px 0">${keys.map(k => `<label style="margin-right:16px">${many ? `Set ${k}: ` : ''}<input type="number" inputmode="numeric" min="1" max="999" data-t="${k}" value="${E(t.sets[k].takers)}" style="width:5em"> learners</label>`).join('')}</p>
      <div class="lbl">3. How many got each item right? <span class="note">(Enter moves to the next item · you can paste a column from Excel)</span></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(${many ? 215 : 118}px,1fr));gap:6px 12px;margin:6px 0">${t.map.map((x, i) => `<div style="display:flex;align-items:center;gap:5px"><span style="min-width:2em;text-align:right"><b>${i + 1}.</b></span>${keys.map(k => (many ? `<span class="note">${k}</span>` : '') + inp(k, i)).join('')}</div>`).join('')}</div>
      <button type="button" class="btn big" id="iaGo">Analyze the results</button>
      <p id="iaStatus" role="status" class="note">${E(note)}</p><div id="iaOut"></div>
      <p><button type="button" class="linkbtn" id="iaClear">Clear the numbers (use this test for another class)</button> · <button type="button" class="linkbtn" id="iaDel">Remove this test from the list</button></p>`;
    $i('#iaTitle').oninput = e => { t.title = e.target.value.slice(0, 80); persist(); };
    $i('#iaSec').oninput = e => { t.section = e.target.value.slice(0, 60); persist(); };
    m.querySelectorAll('[data-t]').forEach(x => x.oninput = () => { t.sets[x.dataset.t].takers = clean(x.value); stale(t); persist(); });
    const cells = [...m.querySelectorAll('[data-i]')];
    cells.forEach(x => {
      x.oninput = () => { t.sets[x.dataset.s].c[+x.dataset.i] = clean(x.value); stale(t); persist(); };
      x.onkeydown = e => { if (e.key !== 'Enter') return; e.preventDefault(); const nx = cells.find(y => y.dataset.s === x.dataset.s && +y.dataset.i === +x.dataset.i + 1); if (nx) { nx.focus(); nx.select(); } else $i('#iaGo').focus(); };
      x.onpaste = e => { const v = (e.clipboardData.getData('text') || '').trim().split(/[\s,;]+/); if (v.length < 2) return; e.preventDefault(); v.forEach((z, j) => { const y = cells.find(q => q.dataset.s === x.dataset.s && +q.dataset.i === +x.dataset.i + j); if (y && /^\d+$/.test(z)) { y.value = z; t.sets[y.dataset.s].c[+y.dataset.i] = clean(z); } }); stale(t); persist(); };
    });
    $i('#iaGo').onclick = () => {
      const r = analyse(t); if (r.errs) { t.done = false; note = ''; $i('#iaStatus').innerHTML = r.errs.map(x => '⚠️ ' + E(x)).join('<br>'); $i('#iaOut').innerHTML = ''; return; }
      const first = !t.done; t.done = true; note = ''; $i('#iaStatus').textContent = ''; persist(); renderOut(t, r);
      if (first) window.gpTrack && gpTrack('items_analyzed', {grade: t.g, subject: t.subj});
      $i('#iaOut').scrollIntoView({behavior: 'smooth', block: 'start'});
    };
    $i('#iaClear').onclick = () => { const c = JSON.parse(JSON.stringify(t)); c.id = t.id + '-c' + Date.now(); c.sig = ''; c.section = ''; c.done = false; Object.keys(c.sets).forEach(k => c.sets[k] = blank(N)); if (hasData(t)) { add(c); st.cur = c.id; note = 'New empty copy for another class. The first class is still in the list above.'; } persist(); render(); };
    $i('#iaDel').onclick = e => { const b = e.target; if (b.dataset.sure) { st.tests = st.tests.filter(x => x !== t); st.cur = ''; persist(); render(); } else { b.dataset.sure = 1; b.textContent = 'Tap again to remove this test and its numbers'; } };
    m.querySelectorAll('[data-unmap]').forEach(b => b.onclick = () => { t.map.forEach(x => { if (x.cid === b.dataset.unmap) x.cid = ''; }); persist(); render(); });
    const mp = $i('#iaMap'); if (mp) mp.onclick = () => { const n = parseNums($i('#iaNums').value, N), c = $i('#iaComp').value; if (!n.length || !c) { toast('Type the item numbers and choose a competency'); return; } n.forEach(k => t.map[k - 1].cid = c); persist(); render(); };
    if (t.done) { const r = analyse(t); if (!r.errs) renderOut(t, r); }
  }
  const clean = v => { const s = String(v).replace(/[^\d]/g, '').slice(0, 3); return s === '' ? '' : +s; };
  function stale(t) { const o = $i('#iaOut'); if (o && o.innerHTML) { o.innerHTML = '<p class="note">The numbers changed. Press Analyze again.</p>'; } }
  function listForT(t) { try { return listFor({grade: t.g, subject: t.subj, term: t.t}).filter(c => c.id); } catch (e) { return []; } }
  const canPractice = c => { const k = compById(c.cid); return !!(k && k.sk && SK[k.sk] && !SK[k.sk].practical && k.sk !== 'e_task'); };
  function renderOut(t, r) {
    const kpi = (v, l) => `<div style="flex:1;min-width:120px;border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:#fff"><b style="font-size:22px">${v}</b><br><span class="note">${l}</span></div>`;
    const b = band(r.mps), pr = r.least.filter(canPractice).slice(0, 4);
    $i('#iaOut').innerHTML = `<h3 style="margin:16px 0 8px">Results: ${E(nameOf(t))}</h3>
      <div style="display:flex;flex-wrap:wrap;gap:8px">${kpi(f1(r.mps) + '%', 'MPS · ' + b[1])}${kpi(`${f1(r.mean)} / ${r.N}`, 'Mean score')}${kpi(r.takers, 'Learners')}${kpi(r.hard.length, `Items below 75% (of ${r.N})`)}</div>
      ${r.setMps.length > 1 ? `<p class="note">${r.setMps.map(s => `Set ${s.k}: ${s.takers} learners, MPS ${f1(s.mps)}%`).join(' · ')}. Items with the same number in Set A and Set B test the same competency and level, so they are counted together.</p>` : ''}
      ${r.comps.length ? `<h4>What to reteach</h4>${r.least.length ? `<ol>${r.least.map(c => `<li style="margin:5px 0">${E(c.title)}<br><span class="note">Item${c.nums.length > 1 ? 's' : ''} ${ranges(c.nums)}</span> · ${pct(c.p)} ${E(band(c.p)[1])}</li>`).join('')}</ol>` : '<p>✅ Every competency is at 75% or higher. No reteaching list this time.</p>'}` : `<p class="note">Match the items to competencies above to see what to reteach.</p>`}
      ${pr.length ? `<div class="hint"><b>Ready to reteach?</b> New practice items for ${pr.length > 1 ? 'these competencies' : 'this competency'}, easier items first, different from the test as far as the item bank allows.<br><button type="button" class="btn" data-ia="practice" style="margin-top:8px">⬇ PDF: practice worksheet and key</button></div>` : ''}
      <h4>Item by item</h4><div class="tp-scroll"><table class="key tp-tos"><thead><tr><th>Item</th><th>Correct</th><th>%</th><th>Mastery level</th>${r.comps.length ? '<th>Competency</th>' : ''}</tr></thead><tbody>${r.items.map(x => `<tr><td>${x.n}</td><td>${x.ok} / ${r.takers}</td><td>${pct(x.p)}</td><td>${E(band(x.p)[1])}</td>${r.comps.length ? `<td>${E(titleC(x.cid))}${x.lv ? ` <span class="note">(${LN[x.lv]})</span>` : ''}</td>` : ''}</tr>`).join('')}</tbody></table></div>
      <div class="tp-dl"><button type="button" class="btn" data-ia="xlsx">⬇ Excel: item analysis and MPS</button> <button type="button" class="btn ghost" data-ia="pdf">⬇ PDF: report to print</button></div>
      <p>Next: type each learner's score in the <a href="./grades.html">Class record</a> to get the term grade.</p>
      <p class="note">MPS = total correct answers ÷ (learners × items) × 100. Mastery levels follow the DepEd achievement scale: 96–100 Mastered, 86–95 Closely Approximating, 66–85 Moving Towards, 35–65 Average, 15–34 Low, 5–14 Very Low, 0–4 No Mastery. Reteach list: below 75%. A low item can also mean an unclear question or a wrong key, so check the item first. Your division may use its own form.</p>`;
    $i('#iaOut').querySelectorAll('[data-ia]').forEach(x => x.onclick = () => download(x.dataset.ia, t));
  }

  /* ---------- new practice items for the competencies to reteach (from the Test & TOS maker's item pools) ---------- */
  function practice(t, r) {
    const cs = r.least.filter(canPractice).slice(0, 4), TB = window.gpTestBuilder; if (!cs.length || !TB || !TB.practicePdf) return null;
    return TB.practicePdf({g: t.g, subj: t.subj, t: t.t, cids: cs.map(c => c.cid), per: cs.length > 2 ? 5 : 8});
  }

  /* ---------- PDF report ---------- */
  function pdf(t, r) {
    const J = pdfLib(); if (!J) return null;
    const pp = PAPERS[S.paper] || PAPERS.short, doc = new J({unit: 'pt', format: [pp.w, pp.h]}), M = 44, Wd = pp.w - 2 * M; let y = M; doc.setLineHeightFactor(1.3);
    const put = (s, size, style, o = {}) => { doc.setFont(PF(), style || 'normal'); doc.setFontSize(size); const ln = doc.splitTextToSize(safe(String(s)), Wd); y += o.before || 0; if (y + ln.length * size * 1.3 > pp.h - M) { doc.addPage(); y = M; } ln.forEach((l, k) => doc.text(l, o.center ? (pp.w - doc.getTextWidth(l)) / 2 : M, y + size + k * size * 1.3)); y += ln.length * size * 1.3; };
    const table = (cols, head, rows) => { const draw = (v, h1) => { doc.setFont(PF(), h1 ? 'bold' : 'normal'); doc.setFontSize(8.5); const c = v.map((z, i) => doc.splitTextToSize(safe(String(z)), cols[i] - 6)), h = Math.max(...c.map(z => z.length)) * 10.6 + 6; if (y + h > pp.h - M) { doc.addPage(); y = M; if (!h1) draw(head, 1); doc.setFont(PF(), 'normal'); } let x0 = M; c.forEach((ln, i) => { if (h1) { doc.setFillColor(232, 240, 236); doc.rect(x0, y, cols[i], h, 'F'); } doc.setDrawColor(128); doc.rect(x0, y, cols[i], h); doc.text(ln, x0 + 3, y + 10.5); x0 += cols[i]; }); y += h; }; draw(head, 1); rows.forEach(v => draw(v)); };
    const d = schoolGet(); if (d.school) put(d.school + (d.schoolId ? ` (School ID: ${d.schoolId})` : ''), 10, 'normal', {center: 1}); const dr = [d.division, d.region].filter(Boolean).join(' · '); if (dr) put(dr, 10, 'normal', {center: 1});
    put('Item Analysis and Mean Percentage Score (MPS)', 14, 'bold', {center: 1, before: 4}); put(nameOf(t), 10.5, 'normal', {center: 1}); y += 8;
    put(`Learners: ${r.takers}     Items: ${r.N}     Mean: ${f1(r.mean)}     MPS: ${f1(r.mps)}% (${band(r.mps)[1]})`, 11, 'bold');
    if (r.setMps.length > 1) put(r.setMps.map(s => `Set ${s.k}: ${s.takers} learners, MPS ${f1(s.mps)}%`).join('     '), 9.5);
    if (r.comps.length) { put('Results per competency (lowest first)', 11.5, 'bold', {before: 10}); y += 4; const w = [70, 45, 130]; table([Wd - 245, ...w], ['Competency', 'Items', '%', 'Mastery level'], r.comps.slice().sort((a, b) => a.p - b.p).map(c => [fullC(c.cid) || c.title, ranges(c.nums), f1(c.p) + '%', band(c.p)[1]])); }
    put('Results per item', 11.5, 'bold', {before: 12}); y += 4;
    table([40, 60, 75, 60, Wd - 235], ['Item', 'Correct', 'Incorrect', '%', 'Mastery level'], r.items.map(x => [x.n, x.ok, r.takers - x.ok, f1(x.p) + '%', band(x.p)[1]]));
    put('MPS = total correct answers ÷ (learners × items) × 100. Levels: 96–100 Mastered, 86–95 Closely Approximating Mastery, 66–85 Moving Towards Mastery, 35–65 Average Mastery, 15–34 Low Mastery, 5–14 Very Low Mastery, 0–4 Absolutely No Mastery.', 8, 'normal', {before: 8});
    const L = '______________________________';
    put(`Prepared by: ${L}  ${d.teacher ? d.teacher + ', Teacher' : '(Teacher)'}`, 10, 'normal', {before: 14}); put(`Checked by: ${L}  ${d.checker ? d.checker + ', ' + (d.checkerPos || 'School Head') : '(Master Teacher / School Head)'}`, 10, 'normal', {before: 10});
    return pdfStamp(doc).output('blob');
  }

  /* ---------- Excel (written directly as .xlsx parts; formulas stay live, so a teacher can correct a number in Excel) ---------- */
  async function xlsx(t, r) {
    if (!window.JSZip) { toast('Excel tool did not load. Check your internet connection and reload.'); return null; }
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', OX = 'http://schemas.openxmlformats.org/', esc1 = s => x(String(s)).replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000b-\u001f]/g, '');
    const str = (ref, v, s = 0) => `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${esc1(v)}</t></is></c>`, num = (ref, v, s = 0) => `<c r="${ref}" s="${s}"><v>${v}</v></c>`, fn = (ref, f, v, s = 0) => typeof v === 'number' ? `<c r="${ref}" s="${s}"><f>${esc1(f)}</f><v>${v}</v></c>` : `<c r="${ref}" s="${s}" t="str"><f>${esc1(f)}</f><v>${esc1(v)}</v></c>`;
    const lev = c => `IF(ROUND(${c}*100,0)>=96,"Mastered",IF(ROUND(${c}*100,0)>=86,"Closely Approximating Mastery",IF(ROUND(${c}*100,0)>=66,"Moving Towards Mastery",IF(ROUND(${c}*100,0)>=35,"Average Mastery",IF(ROUND(${c}*100,0)>=15,"Low Mastery",IF(ROUND(${c}*100,0)>=5,"Very Low Mastery","Absolutely No Mastery"))))))`;
    /* styles: 0 normal, 1 bold, 2 title, 3 header, 4 cell, 5 percent cell, 6 wrapped cell, 7 input cell, 8 bold percent, 9 bold number, 10 input plain */
    const styles = `${X}<styleSheet xmlns="${OX}spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.00"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font><font><b/><sz val="14"/><name val="Arial"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCEBE4"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF7DC"/></patternFill></fill></fills><borders count="2"><border/><border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="11"><xf/><xf fontId="1" applyFont="1"/><xf fontId="2" applyFont="1"/><xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="top"/></xf><xf numFmtId="10" borderId="1" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="top"/></xf><xf borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf fillId="3" borderId="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top"/></xf><xf numFmtId="10" fontId="1" applyNumberFormat="1" applyFont="1" applyAlignment="1"><alignment horizontal="left"/></xf><xf numFmtId="164" fontId="1" applyNumberFormat="1" applyFont="1" applyAlignment="1"><alignment horizontal="left"/></xf><xf fontId="1" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
    const d = schoolGet(), row = (n, cells, ht) => `<row r="${n}"${ht ? ` ht="${ht}" customHeight="1"` : ''}>${cells.join('')}</row>`, H = 10, F0 = H + 1, FL = H + r.N, two = r.used.length > 1;
    /* sheet 1: item analysis. Columns: Item, Correct (one per set), Total correct, Incorrect, %, Mastery level, Level, Competency */
    const cC = r.used.map((k, i) => 'BC'[i]), tot = two ? 'D' : 'B', cs = two ? ['E', 'F', 'G', 'H', 'I'] : ['C', 'D', 'E', 'F', 'G'];
    const TK = two ? '($B$6+$C$6)' : '$B$6';
    const s1 = [row(1, [str('A1', 'Item Analysis and Mean Percentage Score (MPS)', 2)]), row(2, [str('A2', [d.school, d.division, d.region].filter(Boolean).join(' · '))]), row(3, [str('A3', nameOf(t), 1)])];
    s1.push(row(5, r.used.map((k, i) => str(cC[i] + 5, two ? 'Set ' + k : 'Class', 3))), row(6, [str('A6', 'Learners', 1), ...r.used.map((k, i) => num(cC[i] + 6, +t.sets[k].takers, 10))]));
    s1.push(row(7, [str('A7', 'Mean', 1), fn('B7', `SUM(${tot}${F0}:${tot}${FL})/${TK}`, r.mean, 9)]), row(8, [str('A8', 'MPS', 1), fn('B8', `SUM(${tot}${F0}:${tot}${FL})/(${TK}*${r.N})`, r.mps / 100, 8), fn('C8', lev('B8'), band(r.mps)[1], 1)]));
    const heads = ['Item', ...(two ? r.used.map(k => `Correct (Set ${k})`) : ['Correct']), ...(two ? ['Total correct'] : []), 'Incorrect', '% correct', 'Mastery level', 'Item level', 'Competency'];
    s1.push(row(H, heads.map((h, i) => str(String.fromCharCode(65 + i) + H, h, 3)), 32));
    r.items.forEach((it, i) => { const n = F0 + i, c = [num('A' + n, it.n, 4), ...r.used.map((k, j) => num(cC[j] + n, +t.sets[k].c[i], 7))]; if (two) c.push(fn('D' + n, `B${n}+C${n}`, it.ok, 4)); c.push(fn(cs[0] + n, `${TK}-${tot}${n}`, r.takers - it.ok, 4), fn(cs[1] + n, `${tot}${n}/${TK}`, it.p / 100, 5), fn(cs[2] + n, lev(cs[1] + n), band(it.p)[1], 4), str(cs[3] + n, LN[it.lv] || '', 4), str(cs[4] + n, fullC(it.cid), 6)); s1.push(row(n, c)); });
    s1.push(row(FL + 2, [str('A' + (FL + 2), 'Change the yellow cells to correct a number; everything else is computed. MPS = total correct ÷ (learners × items) × 100.')]), row(FL + 4, [str('A' + (FL + 4), 'Prepared by: ' + (d.teacher || '____________________'))]), row(FL + 5, [str('A' + (FL + 5), 'Checked by: ' + (d.checker || '____________________'))]));
    const cols = w => `<cols>${w.map((v, i) => `<col min="${i + 1}" max="${i + 1}" width="${v}" customWidth="1"/>`).join('')}</cols>`;
    const sheet = (rows, w, frz) => `${X}<worksheet xmlns="${OX}spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0">${frz ? `<pane ySplit="${frz}" topLeftCell="A${frz + 1}" activePane="bottomLeft" state="frozen"/>` : ''}</sheetView></sheetViews>${cols(w)}<sheetData>${rows.join('')}</sheetData><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
    const sheets = [['Item analysis', sheet(s1, two ? [11, 12, 12, 12, 11, 11, 31, 12, 70] : [11, 12, 11, 11, 31, 12, 70], H)]];
    if (r.comps.length) {
      const ord = r.comps.slice().sort((a, b) => a.p - b.p), IA = "'Item analysis'!";
      const s2 = [row(1, [str('A1', 'Results per competency (lowest first)', 2)]), row(2, [str('A2', nameOf(t))]), row(4, ['Competency', 'Items', 'No. of items', '% correct', 'Mastery level', 'Action'].map((h, i) => str('ABCDEF'[i] + 4, h, 3)))];
      ord.forEach((c, i) => { const n = 5 + i; s2.push(row(n, [str('A' + n, fullC(c.cid) || c.title, 6), str('B' + n, ranges(c.nums), 6), num('C' + n, c.nums.length, 4), fn('D' + n, `(${c.nums.map(k => IA + tot + (H + k)).join('+')})/(C${n}*${two ? `(${IA}$B$6+${IA}$C$6)` : IA + '$B$6'})`, c.p / 100, 5), fn('E' + n, lev('D' + n), band(c.p)[1], 6), fn('F' + n, `IF(D${n}<0.75,"Reteach","Continue")`, c.p < 75 ? 'Reteach' : 'Continue', 4)])); });
      sheets.push(['Per competency', sheet(s2, [70, 16, 12, 12, 31, 12], 4)]);
    }
    const z = new JSZip();
    z.file('[Content_Types].xml', `${X}<Types xmlns="${OX}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
    z.file('_rels/.rels', `${X}<Relationships xmlns="${OX}package/2006/relationships"><Relationship Id="rId1" Type="${OX}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
    z.file('xl/workbook.xml', `${X}<workbook xmlns="${OX}spreadsheetml/2006/main" xmlns:r="${OX}officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${s[0]}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><calcPr fullCalcOnLoad="1"/></workbook>`);
    z.file('xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="${OX}package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${OX}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId9" Type="${OX}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
    z.file('xl/styles.xml', styles); sheets.forEach((s, i) => z.file(`xl/worksheets/sheet${i + 1}.xml`, s[1]));
    return z.generateAsync({type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }
  async function download(kind, t) {
    const r = analyse(t); if (r.errs) return;
    window.gpTrack && gpTrack('download', {detail: 'items-' + kind});
    try {
      if (kind !== 'xlsx' && window.GP_PDF) await GP_PDF.load();
      const b = kind === 'xlsx' ? await xlsx(t, r) : kind === 'pdf' ? pdf(t, r) : practice(t, r); if (!b) { if (kind === 'practice') toast('No practice items could be made for these competencies'); return; }
      const name = `G${t.g}-${t.subj}-Term${t.t}-${t.title}-${t.section}-${{xlsx: 'item-analysis', pdf: 'MPS-report', practice: 'reteach-practice'}[kind]}`.replace(/[^A-Za-z0-9]+/g, '-').slice(0, 110) + (kind === 'xlsx' ? '.xlsx' : '.pdf');
      const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); toast('Download started: ' + name);
    } catch (e) { console.error(e); toast('Could not make the file. Please try again.'); }
  }
  function openWith(id) { if (id) { st.cur = id; note = ''; persist(); } const d = $i('#itemPrep'); if (!d) return; d.open = true; render(); d.scrollIntoView({behavior: 'smooth'}); }
  function init() { readStore(); const d = $i('#itemPrep'); if (!d) return; d.addEventListener('toggle', () => { if (d.open) render(); }); if (d.open) render(); }
  window.gpItems = {remember, open: openWith, analyse, band, parseNums};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
