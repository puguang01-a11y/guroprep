/* GuroPrep ARAL reading (aral.html): leveled texts (aral-data.js), learner and tutor pages, progress record, quick reading check. No names, no server. */
(function () {
'use strict';
var T = window.ARAL_TEXTS, $ = function (i) { return document.getElementById(i); }, S = {lang: 'en', g: 1, on: {}};
try { var sv = JSON.parse(localStorage.getItem('gpAral.v1') || 'null'); if (sv) { if (sv.lang === 'fil') S.lang = 'fil'; if (sv.g >= 1 && sv.g <= 6) S.g = +sv.g; } } catch (e) {}
var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); };
var track = function (t, x) { try { window.gpTrack && gpTrack(t, x); } catch (e) {} };
var list = function () { return T.filter(function (t) { return t.lang === S.lang && t.g === S.g; }); }, chosen = function () { return list().filter(function (t) { return S.on[t.id]; }); };
var L = {en: {name: 'Name', date: 'Date', words: 'Warm-up words', q: 'Questions', key: 'Answers', tutor: "Tutor's page", level: 'Level'}, fil: {name: 'Pangalan', date: 'Petsa', words: 'Mga salita', q: 'Mga tanong', key: 'Mga sagot', tutor: 'Pahina ng tutor', level: 'Antas'}};
/* Choices are mixed in a fixed order per text, so the learner's page and the key always match. */
function quiz(t) { var h = 7; (t.id).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 9973; }); var last = -1;
  return t.qs.map(function (q, n) { if (!Array.isArray(q)) { var p = q.indexOf('|'); return {q: q.slice(0, p), a: q.slice(p + 1)}; } var k = (h + n * 2 + (n * h) % 3) % 3; if (k === last) k = (k + 1) % 3; last = k; var o = [q[2], q[3]]; o.splice(k, 0, q[1]); return {q: q[0], o: o, a: 'abc'[k] + '. ' + q[1]}; }); }

function draw() {
  [].forEach.call($('lang').children, function (b) { b.classList.toggle('on', b.dataset.v === S.lang); });
  $('lv').innerHTML = [1, 2, 3, 4, 5, 6].map(function (g) { return '<button type="button" data-g="' + g + '" class="' + (g === S.g ? 'on' : '') + '">Level ' + g + '</button>'; }).join('');
  if (!chosen().length) { var f = list()[0]; S.on[f.id] = 1; }
  $('tx').innerHTML = list().map(function (t) { return '<label><input type="checkbox" value="' + t.id + '"' + (S.on[t.id] ? ' checked' : '') + '><span><b>' + esc(t.title) + '</b><span class="muted">' + t.n + ' words · 5 questions</span></span></label>'; }).join('');
  $('cT').innerHTML = list().map(function (t) { return '<option value="' + t.id + '">' + esc(t.title) + ' (' + t.n + ' words)</option>'; }).join('');
  preview(); calc(); try { localStorage.setItem('gpAral.v1', JSON.stringify({lang: S.lang, g: S.g})); } catch (e) {}
}
function preview() { $('pv').innerHTML = chosen().map(function (t) { return '<h3 style="margin:16px 0 4px">' + esc(t.title) + '</h3><p class="muted" style="margin:0">' + esc(t.words.join(' · ')) + '</p><div class="pv">' + esc(t.text) + '</div><ol>' + quiz(t).map(function (q) { return '<li>' + esc(q.q) + (q.o ? '<br><span class="muted">' + q.o.map(function (o, i) { return 'abc'[i] + '. ' + esc(o); }).join(' &nbsp; ') + '</span>' : '') + '<br><span class="muted">✓ ' + esc(q.a) + '</span></li>'; }).join('') + '</ol>'; }).join(''); $('pdf').disabled = $('word').disabled = !chosen().length; }
$('lang').onclick = function (e) { var b = e.target.closest('button'); if (b) { S.lang = b.dataset.v; draw(); } };
$('lv').onclick = function (e) { var b = e.target.closest('button'); if (b) { S.g = +b.dataset.g; draw(); } };
$('tx').onchange = function (e) { S.on[e.target.value] = e.target.checked; preview(); };

/* ---------- quick reading check ---------- */
function calc() {
  var t = T.filter(function (x) { return x.id === $('cT').value; })[0], n = function (i) { var v = $(i).value.trim(); return /^\d+$/.test(v) ? +v : null; }, m = n('cM'), s = n('cS'), q = n('cQ'), o = [], lv = [];
  var band = function (p, a, b) { p = Math.round(p); return p >= a ? 'Independent' : p >= b ? 'Instructional' : 'Frustration'; };
  if (m != null && m > t.n || q != null && q > 5) { $('cOut').innerHTML = '<p class="err">Check the numbers: this text has ' + t.n + ' words and 5 questions.</p>'; return; }
  if (m != null) { var p = 100 * (t.n - m) / t.n; lv.push(band(p, 97, 90)); o.push([Math.round(p) + '%', 'Word reading · ' + lv[0]]); }
  if (q != null) { var c = 100 * q / 5, x = band(c, 80, 59); lv.push(x); o.push([Math.round(c) + '%', 'Comprehension · ' + x]); }
  if (s) o.push([Math.round(t.n / s * 60), 'Words per minute']);
  if (m != null && q != null) { var all = lv.indexOf('Frustration') >= 0 ? 'Frustration' : lv.indexOf('Instructional') >= 0 ? 'Instructional' : 'Independent';
    o.push([all, all === 'Independent' ? (S.g < 6 ? 'Try level ' + (S.g + 1) + ' next' : 'Ready for grade-level texts') : all === 'Instructional' ? 'Stay on level ' + S.g + ' with a new text' : S.g > 1 ? 'Go down to level ' + (S.g - 1) : 'Read the text aloud together first']); }
  $('cOut').innerHTML = o.length ? '<div class="kp">' + o.map(function (x) { return '<div><b>' + x[0] + '</b><span class="muted">' + x[1] + '</span></div>'; }).join('') + '</div>' : '';
}
['cM', 'cS', 'cQ'].forEach(function (i) { $(i).oninput = calc; }); $('cT').onchange = calc;

/* ---------- PDF ---------- */
function dl(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
async function paper() {
  if (!window.jspdf) throw new Error('lib'); if (window.GP_PDF) await GP_PDF.load();
  var ok = window.GP_PDF && GP_PDF.ok, F = ok ? 'gpsans' : 'helvetica', d = new jspdf.jsPDF({unit: 'pt', format: 'a4'}), W = d.internal.pageSize.getWidth(), H = d.internal.pageSize.getHeight(), M = 50, P = {d: d, W: W, H: H, M: M, y: M};
  var tx = function (s) { return window.GP_PDF ? GP_PDF.text(s) : s; };
  P.font = function (sz, st) { d.setFont(F, st || 'normal'); d.setFontSize(sz); };
  P.page = function () { d.addPage(); P.y = M; };
  P.lines = function (s, sz, st, w) { P.font(sz, st); return d.splitTextToSize(tx(s), w || W - 2 * M); };
  P.put = function (s, sz, st, o) { o = o || {}; var x = M + (o.in || 0), ln = P.lines(s, sz, st, W - M - x), lh = sz * (o.lh || 1.35); P.y += o.before || 0; ln.forEach(function (l) { if (P.y + lh > H - 40) P.page(); P.font(sz, st); d.text(l, x, P.y + sz); P.y += lh; }); return ln; };
  P.rule = function (n, gap) { for (var i = 0; i < n; i++) { if (P.y + gap > H - 40) P.page(); P.y += gap; d.setDrawColor(150); d.line(M + 16, P.y, W - M, P.y); } P.y += 4; };
  P.end = function () { var n = d.getNumberOfPages(); for (var i = 1; i <= n; i++) { d.setPage(i); d.setFont('helvetica', 'normal'); d.setFontSize(7.5); d.setTextColor(100); var t = 'Made with GuroPrep - Free lesson plans and worksheets for teachers - guroprep.com'; d.text(t, (W - d.getTextWidth(t)) / 2, H - 18); d.setTextColor(0); } return d.output('blob'); };
  return P;
}
var SZ = {1: 20, 2: 17, 3: 14.5, 4: 13, 5: 11.5, 6: 11.5};
function learnerPage(P, t) { var l = L[t.lang], sz = SZ[t.g];
  P.put(l.name + ': ______________________________      ' + l.date + ': ______________', 11); P.put(t.title, 19, 'bold', {before: 10}); P.put(l.words + ':  ' + t.words.join('     '), 12, 'normal', {before: 4}); P.y += 6;
  t.text.split(/\n+/).forEach(function (p) { P.put(p, sz, 'normal', {lh: t.g > 4 ? 1.45 : 1.6, before: t.g > 4 ? 3 : 5}); });
  P.put(l.q, 13, 'bold', {before: t.g > 4 ? 8 : 12}); var qs = t.g > 4 ? 11 : 12;
  quiz(t).forEach(function (q, i) { var need = q.o ? 64 : 74; if (P.y + need > P.H - 40) P.page(); P.put((i + 1) + '. ' + q.q, qs, 'normal', {before: t.g > 4 ? 4 : 6}); if (q.o) { q.o.forEach(function (o, k) { P.put('abc'[k] + '. ' + o, qs, 'normal', {in: 18}); }); } else P.rule(2, 20); }); }
function tutorPage(P, t) { var l = L[t.lang], d = P.d, sz = t.g > 4 ? 10.5 : 12, n = 0;
  P.put(l.tutor + ': ' + t.title, 16, 'bold'); P.put((t.lang === 'fil' ? 'Filipino' : 'English') + ' · ' + l.level + ' ' + t.g + ' · ' + t.n + ' words. Cross out each word read wrongly. The number at the end of a line is the count of words so far.', 9.5, 'normal', {before: 2}); P.y += 6;
  t.text.split(/\n+/).forEach(function (p) { P.lines(p, sz, 'normal', P.W - 2 * P.M - 40).forEach(function (s) { if (P.y + 20 > P.H - 40) P.page(); P.font(sz); d.text(s, P.M, P.y + sz); n += s.split(/\s+/).filter(function (w) { return /[\p{L}\p{N}]/u.test(w); }).length; P.font(9); d.setTextColor(90); d.text(String(n), P.W - P.M, P.y + sz, {align: 'right'}); d.setTextColor(0); P.y += sz * 1.55; }); P.y += 3; });
  P.put(l.key, 12.5, 'bold', {before: 6}); quiz(t).forEach(function (q, i) { P.put((i + 1) + '. ' + q.a, 10.5); });
  if (P.y + 150 > P.H - 40) P.page();
  P.put('Reading record', 12.5, 'bold', {before: 8});
  ['Words read wrongly: ______    Words read correctly: ' + t.n + ' − ______ = ______    ÷ ' + t.n + ' × 100 = ______ %', 'Time: ______ seconds    Words per minute: ' + t.n + ' ÷ ______ × 60 = ______', 'Correct answers: ______ ÷ 5 × 100 = ______ %'].forEach(function (s) { P.put(s, 10.5, 'normal', {before: 5}); });
  P.put('Word reading: Independent 97–100%, Instructional 90–96%, Frustration 89% and below. Comprehension: Independent 80–100%, Instructional 59–79%, Frustration 58% and below (Phil-IRI cut-offs).', 9, 'normal', {before: 6}); return n; }
async function packPdf(ts) { var P = await paper(); ts.forEach(function (t, i) { if (i) P.page(); learnerPage(P, t); P.page(); tutorPage(P, t); }); return P.end(); }
async function recordPdf() { var P = await paper(), d = P.d, c = [26, 54, 128, 36, 48, 42, 52, 109], h = ['No.', 'Date', 'Text', 'Level', 'Word reading %', 'Words / min', 'Under-stood %', 'Level reached and next step'], x0 = P.M, y;
  P.put('Reading progress record', 17, 'bold'); P.put('Learner: ______________________________   Grade and section: __________________', 11, 'normal', {before: 8}); P.put('Tutor: ________________________________   Starting level: ____________________', 11, 'normal', {before: 6}); P.y += 12; y = P.y;
  var row = function (v, ht, head) { var x = x0; c.forEach(function (w, i) { if (head) { d.setFillColor(232, 240, 236); d.rect(x, y, w, ht, 'F'); } d.setDrawColor(130); d.rect(x, y, w, ht); if (v[i]) { P.font(8.5, head ? 'bold' : 'normal'); d.text(d.splitTextToSize(v[i], w - 6), x + 3, y + 11); } x += w; }); y += ht; };
  row(h, 36, 1); for (var i = 1; i <= 20; i++) row([String(i)], 26); P.y = y; P.put('I = Independent, N = Instructional, F = Frustration. Keep this page private: it has the learner’s name and results.', 9, 'normal', {before: 8}); return P.end(); }
async function run(b, f) { var m = $('msg'); b.disabled = true; m.textContent = '⏳ Preparing your file…'; try { await f(); m.textContent = '✅ Downloaded. Look in your Downloads folder.'; } catch (e) { m.textContent = 'The file could not be made. Check your internet connection, reload the page and try again.'; } b.disabled = false; }
var fname = function (x) { return 'ARAL reading ' + (S.lang === 'fil' ? 'Filipino' : 'English') + ' level ' + S.g + x; }, made = function (k) { track('aral_made', {grade: String(S.g), subject: 'ARAL reading ' + (S.lang === 'fil' ? 'Filipino' : 'English')}); track('download', {detail: k}); };
$('pdf').onclick = function () { run(this, async function () { dl(await packPdf(chosen()), fname('.pdf')); made('aral-pdf'); }); };
$('track').onclick = function () { run(this, async function () { dl(await recordPdf(), 'Reading progress record.pdf'); track('download', {detail: 'aral-record'}); }); };
$('word').onclick = function () { run(this, async function () { var parts = []; chosen().forEach(function (t) { var l = L[t.lang], q = quiz(t); parts.push(t.title + '\n\n' + l.name + ': ____________________   ' + l.date + ': ____________\n\n' + l.words + ': ' + t.words.join(', ') + '\n\n' + t.text.replace(/\n+/g, '\n\n') + '\n\n' + l.q + '\n' + q.map(function (x, i) { return (i + 1) + '. ' + x.q + (x.o ? '\n' + x.o.map(function (o, k) { return '    ' + 'abc'[k] + '. ' + o; }).join('\n') : '\n    ______________________________________________'); }).join('\n')); parts.push(l.tutor + ': ' + t.title + ' (' + t.n + ' words)\n\n' + l.key + '\n' + q.map(function (x, i) { return (i + 1) + '. ' + x.a; }).join('\n')); });
  GuroOffice.download(await GuroOffice.docx(parts, 'a4'), fname('.docx')); made('aral-docx'); }); };
window.gpAral = {pack: packPdf, quiz: quiz};
draw();
})();
