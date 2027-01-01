/* GuroPrep Class record (grades.html). Everything is saved on this device only (localStorage gpClassRecord.v1); nothing here sends names or scores. */
(function () {
'use strict';
var G = window.GPGrades, $ = function (i) { return document.getElementById(i); }, KEY = 'gpClassRecord.v1', st = null; try { st = window.localStorage; } catch (e) {}
var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); };
var track = function (t, x) { try { window.gpTrack && gpTrack(t, x); } catch (e) {} };
var COMP = [['ww', 'Written / oral works', 'WW', 'Written works'], ['pt', 'Performance tasks', 'PT', 'Performance tasks'], ['ex', 'Examinations', 'EX', 'Examinations']], EXN = ['ST 1', 'ST 2', 'TE'], MAX = 10;
var nid = 0, uid = function () { return Date.now().toString(36) + (nid++).toString(36) + Math.random().toString(36).slice(2, 5); };
var blankTerm = function () { return {ww: ['', '', ''], pt: ['', ''], ex: ['', '', ''], s: {}}; };
function blankClass() { return {id: uid(), grade: 4, subject: '', section: '', preset: 'acad', w: [20, 50, 30], learners: [], terms: {1: blankTerm(), 2: blankTerm(), 3: blankTerm()}}; }
function termNow() { var d = new Date(), k = d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); return k < 20260916 ? 1 : k < 20261219 ? 2 : 3; }
/* A saved file or an old copy is never trusted: everything is read into a clean class. */
function tidy(c) {
  var o = blankClass(), num = function (v) { return v === '' || v == null || !isFinite(v) ? '' : Math.max(0, Math.min(999, +v)); };
  o.id = String(c.id || o.id).slice(0, 40); o.grade = Math.max(2, Math.min(12, Math.round(+c.grade) || 4)); ['subject', 'section'].forEach(function (k) { o[k] = String(c[k] || '').slice(0, 60); });
  o.preset = G.PRESETS.some(function (p) { return p[0] === c.preset && p[1](o.grade); }) ? c.preset : first(o.grade); if (Array.isArray(c.w) && c.w.length === 3) o.w = c.w.map(num).map(Number);
  var ids = {}; (Array.isArray(c.learners) ? c.learners : []).slice(0, 150).forEach(function (l) { if (!l) return; var id = String(l.id || uid()).replace(/[^\w-]/g, '').slice(0, 40); if (!id || ids[id]) return; ids[id] = 1; o.learners.push({id: id, name: String(l.name || '').slice(0, 80), grp: l.grp === 'M' || l.grp === 'F' ? l.grp : ''}); });
  [1, 2, 3].forEach(function (t) { var x = c.terms && c.terms[t]; if (!x) return; ['ww', 'pt', 'ex'].forEach(function (k) { if (Array.isArray(x[k]) && x[k].length) o.terms[t][k] = x[k].slice(0, k === 'ex' ? 3 : MAX).map(num); }); while (o.terms[t].ex.length < 3) o.terms[t].ex.push('');
    o.learners.forEach(function (l) { var s = x.s && x.s[l.id]; if (!s) return; var q = o.terms[t].s[l.id] = {}; ['ww', 'pt', 'ex'].forEach(function (k) { q[k] = Array.isArray(s[k]) ? s[k].slice(0, MAX).map(num) : []; }); }); });
  return o;
}
function first(g) { return G.PRESETS.filter(function (p) { return p[1](g); })[0][0]; }
var S = {classes: [], cur: '', term: termNow(), col: ''};
try { var sv = JSON.parse(st && st.getItem(KEY) || 'null'); if (sv && Array.isArray(sv.classes)) { S.classes = sv.classes.map(tidy); S.cur = sv.cur; } } catch (e) {}
if (!S.classes.length) S.classes.push(blankClass());
var C = function () { return S.classes.filter(function (c) { return c.id === S.cur; })[0] || S.classes[0]; };
var full = false;
function save() { try { st.setItem(KEY, JSON.stringify({v: 1, classes: S.classes, cur: C().id})); full = false; } catch (e) { if (!full) { full = true; alertBox(); } } }
var small = function () { return window.matchMedia('(max-width:760px)').matches; }, view = '';
var oneCol = function () { return view ? view === 'one' : small(); };
var T = function () { return C().terms[S.term]; };
var sc = function (t, id) { return t.s[id] || (t.s[id] = {ww: [], pt: [], ex: []}); };
var label = function (c) { return [c.subject || 'New class', 'Grade ' + c.grade, c.section].filter(Boolean).join(' · '); };
var calc = function (c, t, l) { return G.term(c.terms[t], c.terms[t].s[l.id], c.w); };
var fin = function (c, l) { var r = [1, 2, 3].map(function (t) { return calc(c, t, l); }); return {r: r, f: r.every(function (x) { return x.done; }) ? G.final(r.map(function (x) { return x.grade; })) : null}; };
var n2 = function (v) { return v == null ? '' : G.r2(v).toFixed(2); };

/* ---------- class ---------- */
function drawClass() {
  var c = C(); S.cur = c.id;
  $('pick').innerHTML = S.classes.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x === c ? ' selected' : '') + '>' + esc(label(x)) + '</option>'; }).join('');
  $('grade').innerHTML = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (g) { return '<option value="' + g + '"' + (g === c.grade ? ' selected' : '') + '>Grade ' + g + '</option>'; }).join('');
  $('subject').value = c.subject; $('section').value = c.section;
  $('preset').innerHTML = G.PRESETS.filter(function (p) { return p[1](c.grade); }).map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === c.preset ? ' selected' : '') + '>' + esc(p[2]) + (p[3] ? ' (' + p[3].join(' / ') + ')' : '') + '</option>'; }).join('');
  var own = c.preset === 'own', tot = c.w.reduce(function (a, b) { return a + b; }, 0);
  $('wts').innerHTML = COMP.map(function (k, i) { return k[3] + ': ' + (own ? '<input type="text" inputmode="numeric" data-w="' + i + '" value="' + c.w[i] + '" aria-label="' + k[3] + ' weight">%' : '<b>' + c.w[i] + '%</b>'); }).join(' &nbsp; ') + (own && tot !== 100 ? ' <b style="color:#b3261e">Total is ' + tot + '%. It must be 100%.</b>' : '');
  $('gNote').textContent = c.grade <= 3 ? 'Kindergarten and Grade 1 use descriptive grades this school year, so they are not listed. Grades 2 and 3 still use numbers in SY 2026–2027.' : c.grade === 12 ? 'Classes still on the old senior high curriculum keep the old weights with the new transmutation table. If your class has no summative test, leave its highest possible score empty.' : '';
}
function all() { drawClass(); drawScores(); }
$('pick').onchange = function () { S.cur = this.value; save(); all(); };
$('newC').onclick = function () { var c = blankClass(); S.classes.push(c); S.cur = c.id; save(); all(); $('subject').focus(); };
$('copyC').onclick = function () { var o = C(), c = blankClass(); c.grade = o.grade; c.section = o.section; c.preset = o.preset; c.w = o.w.slice(); c.learners = o.learners.map(function (l) { return {id: l.id, name: l.name, grp: l.grp}; }); S.classes.push(c); S.cur = c.id; save(); all(); $('subject').focus(); };
$('grade').onchange = function () { var c = C(); c.grade = +this.value; if (!G.PRESETS.some(function (p) { return p[0] === c.preset && p[1](c.grade); })) setPreset(c, first(c.grade)); save(); all(); };
function setPreset(c, id) { c.preset = id; var p = G.PRESETS.filter(function (x) { return x[0] === id; })[0]; if (p[3]) c.w = p[3].slice(); }
$('preset').onchange = function () { setPreset(C(), this.value); save(); all(); };
['subject', 'section'].forEach(function (k) { $(k).oninput = function () { C()[k] = this.value; save(); var o = $('pick').selectedOptions[0]; if (o) o.textContent = label(C()); };
  $(k).onchange = function () { var c = C(); if (k === 'subject' && c.grade >= 4 && c.grade <= 10 && (c.preset === 'acad' || c.preset === 'tle')) { setPreset(c, /\b(epp|tle|mapeh|music|arts?|p\.?e\.?|physical education|health|ict)\b/i.test(c.subject) ? 'tle' : 'acad'); save(); drawClass(); drawScores(); } }; });
$('wts').addEventListener('change', function (e) { var i = e.target.dataset.w; if (i == null) return; C().w[i] = Math.max(0, Math.min(100, Math.round(+e.target.value) || 0)); save(); all(); });
$('addL').onclick = function () {
  var c = C(), grp = '', n = 0, dup = 0, have = {}; c.learners.forEach(function (l) { have[l.name.toLowerCase()] = 1; });
  $('paste').value.split(/\r?\n/).forEach(function (x) {
    x = x.split('\t').map(function (y) { return y.trim(); }).filter(function (y) { return y && !/^\d+[.)]?$/.test(y); })[0] || ''; x = x.replace(/^\d+[.)]?\s+/, '').replace(/\s+/g, ' ').trim(); if (!x) return;
    var m = /^(fe)?males?:?$/i.exec(x) || /^(boys|girls|lalaki|babae):?$/i.exec(x); if (m) { grp = /^(female|girls|babae)/i.test(x) ? 'F' : 'M'; return; }
    if (have[x.toLowerCase()]) { dup++; return; } if (c.learners.length >= 150) return; have[x.toLowerCase()] = 1; c.learners.push({id: uid(), name: x.slice(0, 80), grp: grp}); n++;
  });
  c.learners = c.learners.filter(function (l) { return l.grp === 'M'; }).concat(c.learners.filter(function (l) { return l.grp === 'F'; }), c.learners.filter(function (l) { return !l.grp; }));
  $('lMsg').textContent = (n ? 'Added ' + n + ' learner' + (n > 1 ? 's' : '') + '.' : 'Nothing to add. Paste one name per line.') + (dup ? ' ' + dup + ' already in the list.' : '');
  if (n) { $('paste').value = ''; save(); all(); $('scores').scrollIntoView({behavior: 'smooth', block: 'start'}); }
};

/* ---------- scores ---------- */
function cols(t) { var o = []; COMP.forEach(function (k, ci) { if (!C().w[ci]) return; t[k[0]].forEach(function (h, i) { o.push({k: k[0], i: i, n: k[0] === 'ex' ? EXN[i] : k[2] + ' ' + (i + 1)}); }); }); return o; }
function drawScores() {
  var c = C(), on = c.learners.length > 0; $('scores').hidden = $('out').hidden = !on; if (!on) return;
  $('tabs').innerHTML = [1, 2, 3].map(function (t) { return '<button data-t="' + t + '" class="' + (S.term === t ? 'on' : '') + '">Term ' + t + '</button>'; }).join('') + '<button data-t="4" class="' + (S.term === 4 ? 'on' : '') + '">Final grades</button>';
  if (S.term === 4) return drawFinal();
  var t = T(), one = oneCol();
  $('tools').innerHTML = (one ? '' : ['ww', 'pt'].map(function (k, i) { return c.w[i] ? '<button class="b" data-add="' + k + '">+ ' + COMP[i][3].replace(/s$/, '') + '</button>' : ''; }).join('')) + '<button class="b" id="vw">' + (one ? 'Show the whole table' : 'One score at a time') + '</button>';
  $('hint').innerHTML = (one ? 'Choose a column, type its highest possible score, then one score per learner.' : 'First type the <b>highest possible score</b> (yellow row). Enter moves down. You can paste a column from Excel.') + ' <b>Empty = not recorded yet. No work = type 0.</b>';
  (one ? drawOne : drawGrid)(c, t); alertBox();
}
var inp = function (k, i, id, v, lab) { return '<input type="text" inputmode="decimal" autocomplete="off" data-k="' + k + '" data-i="' + i + '" data-l="' + id + '" value="' + esc(v) + '" aria-label="' + esc(lab) + '">'; };
var gradeCell = function (r) { return '<td class="res tg' + (r.grade != null && r.grade < 75 ? ' low' : '') + '">' + (r.grade == null ? '' : r.grade + (r.done ? '' : '*')) + '</td>'; };
var resCells = function (r) { return '<td class="res">' + n2(r.ww.ps) + '</td><td class="res">' + n2(r.pt.ps) + '</td><td class="res">' + n2(r.ex.ps) + '</td><td class="res">' + n2(r.ig) + '</td><td class="res">' + (r.grade == null ? '' : G.descriptor(r.grade)) + '</td>'; };
var grpRow = function (c, i, n) { var l = c.learners[i], p = c.learners[i - 1]; return l.grp && (!p || p.grp !== l.grp) ? '<tr class="grp"><td class="nmc">' + (l.grp === 'M' ? 'Male' : 'Female') + '</td><td colspan="' + n + '"></td></tr>' : ''; };
function drawGrid(c, t) {
  var cs = cols(t), h1 = '<th class="nmc">Learner</th><th>Term</th>', h2 = '<th class="nmc"></th><th>grade</th>', h3 = '<th class="nmc">Highest possible</th><th></th>';
  COMP.forEach(function (k, i) { if (c.w[i]) h1 += '<th colspan="' + t[k[0]].length + '">' + k[1] + ' (' + c.w[i] + '%)</th>'; }); h1 += '<th colspan="5">Results</th><th></th>';
  cs.forEach(function (x) { h2 += '<th>' + x.n + (x.k !== 'ex' && x.i === t[x.k].length - 1 && x.i > 0 ? ' <button class="x" style="width:22px;height:22px;font-size:.85rem" data-rm="' + x.k + '" title="Remove this column" aria-label="Remove ' + x.n + '">✕</button>' : '') + '</th>'; h3 += '<th>' + inp(x.k, x.i, '', t[x.k][x.i], x.n + ' highest possible score') + '</th>'; });
  h2 += '<th>WW %</th><th>PT %</th><th>EX %</th><th>Initial</th><th>Descriptor</th><th></th>'; h3 += '<th colspan="6"></th>';
  var rows = c.learners.map(function (l, i) { var s = sc(t, l.id);
    return grpRow(c, i, cs.length + 7) + '<tr data-r="' + l.id + '"><td class="nmc"><input type="text" data-name="' + l.id + '" value="' + esc(l.name) + '" title="' + esc(l.name) + '" aria-label="Name"></td>' + gradeCell(calc(c, S.term, l)) + cs.map(function (x) { return '<td>' + inp(x.k, x.i, l.id, s[x.k][x.i] == null ? '' : s[x.k][x.i], l.name + ' ' + x.n) + '</td>'; }).join('') + resCells(calc(c, S.term, l)) + '<td><button class="x" data-del="' + l.id + '" title="Remove learner" aria-label="Remove ' + esc(l.name) + '">✕</button></td></tr>'; }).join('');
  $('sheet').innerHTML = '<div class="wrap"><table class="g"><thead><tr>' + h1 + '</tr><tr class="h2">' + h2 + '</tr><tr class="h3">' + h3 + '</tr></thead><tbody>' + rows + '</tbody><tfoot id="foot"></tfoot></table></div>'; foot(); mark();
}
function foot() { var f = $('foot'); if (!f) return; var c = C(), t = T(), cs = cols(t), v = cs.map(function (x) { return G.column(t[x.k][x.i], c.learners.map(function (l) { return sc(t, l.id)[x.k][x.i]; })); });
  f.innerHTML = '<tr><td class="nmc">Class mean</td><td></td>' + v.map(function (x) { return '<td>' + (x ? G.r2(x.mean) : '') + '</td>'; }).join('') + '<td colspan="6"></td></tr><tr><td class="nmc">MPS</td><td></td>' + v.map(function (x) { return '<td>' + (x ? Math.round(x.mps * 10) / 10 + '%' : '') + '</td>'; }).join('') + '<td colspan="6"></td></tr>'; }
function drawOne(c, t) {
  var cs = cols(t), id = function (x) { return x.k + x.i; }, x = cs.filter(function (y) { return id(y) === S.col; })[0] || cs[0]; S.col = id(x);
  var opts = cs.map(function (y) { return '<option value="' + id(y) + '"' + (y === x ? ' selected' : '') + '>' + ({ww: 'Written work ', pt: 'Performance task ', ex: ''}[y.k] + (y.k === 'ex' ? ['Summative Test 1', 'Summative Test 2', 'Term Examination'][y.i] : y.i + 1)) + (G.has(t[y.k][y.i]) ? ' ✓' : '') + '</option>'; }).join('');
  $('sheet').innerHTML = '<div class="row"><select id="col" style="flex:1" aria-label="Column">' + opts + '<option value="+ww">+ Add a written work</option><option value="+pt">+ Add a performance task</option></select></div><p class="row" style="margin:10px 0"><label for="hp"><b>Highest possible score</b></label> ' + inp(x.k, x.i, '', t[x.k][x.i], 'Highest possible score').replace('<input', '<input id="hp" style="width:5em;text-align:center"') + '</p>' +
    '<div class="one"><span class="hd">Learner</span><span class="hd" style="text-align:center">Score</span><span class="hd" style="text-align:center">Term grade</span>' + c.learners.map(function (l) { var r = calc(c, S.term, l), v = sc(t, l.id)[x.k][x.i]; return '<span>' + esc(l.name) + '</span>' + inp(x.k, x.i, l.id, v == null ? '' : v, l.name + ' ' + x.n) + '<span class="gr" data-g="' + l.id + '">' + (r.grade == null ? '–' : r.grade + (r.done ? '' : '*')) + '</span>'; }).join('') + '</div>'; mark();
}
function mark() { var t = T(); [].forEach.call($('sheet').querySelectorAll('input[data-l]'), function (e) { var l = e.dataset.l; if (!l) return; var v = sc(t, l)[e.dataset.k][e.dataset.i], h = t[e.dataset.k][e.dataset.i], b = G.has(v) && (!G.has(h) || !(+h > 0) || +v > +h); e.classList.toggle('bad', b); e.title = b ? (G.has(h) ? 'Higher than the highest possible score' : 'Type the highest possible score first') : ''; }); }
function alertBox() {
  var a = [], c = C(); if (full) a.push('This browser could not save the class record (storage is full or blocked). Save a backup file now.');
  if (c.w.reduce(function (x, y) { return x + y; }, 0) !== 100) a.push('The weights do not add up to 100%.');
  if (S.term < 4 && c.learners.length) { var bad = 0, miss = 0; c.learners.forEach(function (l) { var r = calc(c, S.term, l); bad += r.bad; if (r.grade != null && r.miss) miss++; });
    if (bad) a.push(bad + ' score' + (bad > 1 ? 's are' : ' is') + ' higher than the highest possible score, or the highest possible score is missing (red). No grade is shown for those learners.');
    if (miss) a.push(miss + ' learner' + (miss > 1 ? 's have' : ' has') + ' missing scores. A grade with * uses only the scores recorded so far and is not final.'); }
  $('alerts').innerHTML = a.map(function (x) { return '<div class="warn">' + esc(x) + '</div>'; }).join('');
}
function refresh(id) { var c = C(); c.learners.forEach(function (l) { if (id && l.id !== id) return; var r = calc(c, S.term, l), tr = $('sheet').querySelector('tr[data-r="' + l.id + '"]');
    if (tr) { var old = tr.querySelectorAll('.res'), tmp = document.createElement('tbody'); tmp.innerHTML = '<tr>' + gradeCell(r) + resCells(r) + '</tr>'; [].forEach.call(tmp.querySelectorAll('.res'), function (n, i) { old[i].className = n.className; old[i].textContent = n.textContent; }); }
    var g = $('sheet').querySelector('[data-g="' + l.id + '"]'); if (g) g.textContent = r.grade == null ? '–' : r.grade + (r.done ? '' : '*'); }); foot(); mark(); alertBox(); }
var parse = function (v) { v = String(v).replace(',', '.').replace(/[^\d.]/g, ''); return v === '' || !isFinite(v) ? '' : Math.min(999, +v); };
function put(e, v) { var t = T(), l = e.dataset.l, k = e.dataset.k, i = +e.dataset.i; v = parse(v); if (l) sc(t, l)[k][i] = v; else t[k][i] = v; return v; }
$('sheet').addEventListener('input', function (e) { var d = e.target.dataset;
  if (d.name) { C().learners.forEach(function (l) { if (l.id === d.name) l.name = e.target.value.slice(0, 80); }); return save(); }
  if (!d.k) return; put(e.target, e.target.value); save(); refresh(d.l); });
var sameCol = function (e) { return [].filter.call($('sheet').querySelectorAll('input[data-k="' + e.dataset.k + '"][data-i="' + e.dataset.i + '"]'), function () { return true; }); };
$('sheet').addEventListener('keydown', function (e) { if (!e.target.dataset.k || (e.key !== 'Enter' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return; e.preventDefault(); var a = sameCol(e.target), n = a[a.indexOf(e.target) + (e.key === 'ArrowUp' ? -1 : 1)]; if (n) { n.focus(); n.select(); } });
$('sheet').addEventListener('paste', function (e) { if (!e.target.dataset.k) return; var txt = e.clipboardData.getData('text').replace(/\r/g, '').replace(/\n$/, ''); if (!/[\n\t]/.test(txt)) return; e.preventDefault();
  var rows = txt.split('\n').map(function (x) { return x.split('\t'); }), a = sameCol(e.target), at = a.indexOf(e.target), cs = cols(T()), c0 = cs.findIndex(function (x) { return x.k === e.target.dataset.k && x.i === +e.target.dataset.i; });
  rows.forEach(function (r, y) { r.forEach(function (v, x) { var col = cs[c0 + x]; if (!col || (x && oneCol())) return; var list = [].slice.call($('sheet').querySelectorAll('input[data-k="' + col.k + '"][data-i="' + col.i + '"]')), el = list[at + y]; if (el) el.value = put(el, v); }); }); save(); refresh(); });
$('sheet').addEventListener('change', function (e) { if (e.target.id !== 'col') return; var v = e.target.value; if (v[0] === '+') addCol(v.slice(1)); else { S.col = v; drawScores(); } });
function addCol(k) { var t = T(); if (t[k].length < MAX) { t[k].push(''); S.col = k + (t[k].length - 1); save(); } drawScores(); }
$('sheet').addEventListener('click', function (e) { var b = e.target.closest('[data-rm],[data-del]'); if (!b) return; var c = C(), t = T();
  if (b.dataset.rm) { var k = b.dataset.rm, i = t[k].length - 1, used = c.learners.some(function (l) { return G.has(sc(t, l.id)[k][i]); }); if (used && !confirm('Remove this column and its scores?')) return; t[k].pop(); c.learners.forEach(function (l) { sc(t, l.id)[k].length = Math.min(sc(t, l.id)[k].length, i); }); }
  else { var l0 = c.learners.filter(function (l) { return l.id === b.dataset.del; })[0]; if (!confirm('Remove ' + l0.name + ' and all scores in this class?')) return; c.learners = c.learners.filter(function (l) { return l !== l0; }); [1, 2, 3].forEach(function (n) { delete c.terms[n].s[l0.id]; }); }
  save(); all(); });
$('tools').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.add) addCol(b.dataset.add); else { view = oneCol() ? 'grid' : 'one'; drawScores(); } });
$('tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { S.term = +b.dataset.t; drawScores(); } });
function finalRows(c) { return c.learners.map(function (l) { var x = fin(c, l); return {l: l, t: x.r.map(function (r) { return r.grade == null ? '' : r.grade + (r.done ? '' : '*'); }), f: x.f}; }); }
function drawFinal() { var c = C(); $('tools').innerHTML = ''; $('hint').textContent = 'The final grade appears when all three term grades are complete. * = some scores are still missing.'; alertBox();
  $('sheet').innerHTML = '<div class="wrap"><table class="g"><thead><tr><th class="nmc">Learner</th><th>Term 1</th><th>Term 2</th><th>Term 3</th><th>Final grade</th><th>Descriptor</th><th>Remarks</th></tr></thead><tbody>' + finalRows(c).map(function (x, i) { return grpRow(c, i, 6) + '<tr><td class="nmc">' + esc(x.l.name) + '</td>' + x.t.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '<td class="res tg' + (x.f != null && x.f < 75 ? ' low' : '') + '">' + (x.f == null ? '' : x.f) + '</td><td class="res">' + (x.f == null ? '' : G.descriptor(x.f)) + '</td><td class="res">' + (x.f == null ? '' : x.f >= 75 ? 'Passed' : 'Did not meet 75') + '</td></tr>'; }).join('') + '</tbody></table></div>'; }

/* ---------- downloads ---------- */
function dl(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name.replace(/[\\/:*?"<>|]+/g, ' ').trim(); document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
var CN = function (n) { var s = ''; n++; while (n) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = Math.floor((n - 1) / 26); } return s; };
async function book(c) {
  var X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', O = 'http://schemas.openxmlformats.org/', E = function (s) { return esc(s).replace(/[\u0000-\u0008\u000b-\u001f]/g, ''); };
  var str = function (r, v, s) { return '<c r="' + r + '" s="' + (s || 0) + '" t="inlineStr"><is><t xml:space="preserve">' + E(v) + '</t></is></c>'; }, num = function (r, v, s) { return G.has(v) ? '<c r="' + r + '" s="' + (s || 0) + '"><v>' + v + '</v></c>' : '<c r="' + r + '" s="' + (s || 0) + '"/>'; };
  var fn = function (r, f, v, s) { return v == null || v === '' || typeof v === 'string' ? '<c r="' + r + '" s="' + s + '" t="str"><f>' + E(f) + '</f><v>' + E(v == null ? '' : v) + '</v></c>' : '<c r="' + r + '" s="' + s + '"><f>' + E(f) + '</f><v>' + v + '</v></c>'; };
  /* styles: 0 plain, 1 bold, 2 title, 3 header, 4 score, 5 yellow HPS, 6 two decimals, 7 bold whole number, 8 text cell */
  var b = '<border><left style="thin"><color rgb="FFC9D6CD"/></left><right style="thin"><color rgb="FFC9D6CD"/></right><top style="thin"><color rgb="FFC9D6CD"/></top><bottom style="thin"><color rgb="FFC9D6CD"/></bottom></border>', ctr = '<alignment horizontal="center" vertical="center" wrapText="1"/>';
  var xf = function (n, f, l, br, al) { return '<xf numFmtId="' + n + '" fontId="' + f + '" fillId="' + l + '" borderId="' + br + '" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"' + (al ? ' applyAlignment="1">' + al + '</xf>' : '/>'); };
  var styles = X + '<styleSheet xmlns="' + O + 'spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font><font><b/><sz val="14"/><name val="Arial"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCEBE4"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF7DC"/></patternFill></fill></fills><borders count="2"><border/>' + b + '</borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="9"><xf/>' + xf(0, 1, 0, 0) + xf(0, 2, 0, 0) + xf(0, 1, 2, 1, ctr) + xf(0, 0, 0, 1, ctr) + xf(0, 1, 3, 1, ctr) + xf(2, 0, 0, 1, ctr) + xf(1, 1, 2, 1, ctr) + xf(0, 0, 0, 1) + '</cellXfs></styleSheet>';
  var row = function (n, cells) { return '<row r="' + n + '">' + cells.join('') + '</row>'; }, sheets = [], n = c.learners.length, F = 8, L = F + n - 1;
  var desc = function (x) { return 'IF(' + x + '="","",IF(' + x + '>=90,"Advancing",IF(' + x + '>=80,"Benchmarking",IF(' + x + '>=75,"Connecting",IF(' + x + '>=65,"Developing","Emerging")))))'; }, info = label(c), gradeCol = {};
  [1, 2, 3].forEach(function (tn) {
    var t = c.terms[tn], R = [row(1, [str('A1', 'Class Record · Term ' + tn + ' · SY 2026–2027', 2)]), row(2, [str('A2', info, 1)]), row(3, [str('A3', 'Weights: Written works ' + c.w[0] + '%, Performance tasks ' + c.w[1] + '%, Examinations ' + c.w[2] + '%')])], h5 = [str('A5', 'No.', 3), str('B5', 'Learner', 3)], h6 = [str('A6', '', 3), str('B6', '', 3)], h7 = [str('A7', '', 5), str('B7', 'Highest possible score', 5)], p = 2, blocks = [], merges = ['A5:A6', 'B5:B6'];
    COMP.forEach(function (k, ci) { if (!c.w[ci]) return; var a = p, hp = t[k[0]]; hp.forEach(function (h, i) { h5.push(str(CN(p) + 5, i ? '' : k[1] + ' (' + c.w[ci] + '%)', 3)); h6.push(str(CN(p) + 6, k[0] === 'ex' ? EXN[i] : k[2] + ' ' + (i + 1), 3)); h7.push(num(CN(p) + 7, h, 5)); p++; });
      ['%', 'Weighted'].forEach(function (x, i) { h5.push(str(CN(p) + 5, '', 3)); h6.push(str(CN(p) + 6, x, 3)); h7.push(i ? num(CN(p) + 7, c.w[ci], 5) : str(CN(p) + 7, '', 5)); p++; }); merges.push(CN(a) + '5:' + CN(p - 1) + '5'); blocks.push({k: k[0], ci: ci, a: a, b: a + hp.length - 1, ps: p - 2, ws: p - 1}); });
    ['Missing scores', 'Initial grade', 'Term grade', 'Descriptor'].forEach(function (x, i) { h5.push(str(CN(p + i) + 5, x, 3)); h6.push(str(CN(p + i) + 6, '', 3)); h7.push(str(CN(p + i) + 7, '', 5)); merges.push(CN(p + i) + '5:' + CN(p + i) + '6'); });
    gradeCol[tn] = [CN(p + 2), CN(p)]; R.push(row(5, h5), row(6, h6), row(7, h7));
    c.learners.forEach(function (l, i) { var r = F + i, s = t.s[l.id] || {ww: [], pt: [], ex: []}, v = calc(c, tn, l), cells = [num('A' + r, i + 1, 4), str('B' + r, l.name, 8)], miss = [], bad = [];
      blocks.forEach(function (x) { var A = CN(x.a), B = CN(x.b), sr = A + r + ':' + B + r, hr = A + '$7:' + B + '$7', pv = v[x.k];
        for (var q = x.a; q <= x.b; q++) cells.push(num(CN(q) + r, s[x.k][q - x.a], 4));
        var any = 'SUMPRODUCT((' + hr + '<>"")*(' + sr + '<>""))=0', f;
        if (x.k === 'ex') { var q3 = [0, 1, 2].map(function (j) { var z = CN(x.a + j); return ['IF(OR(' + z + '$7="",' + z + r + '=""),0,' + z + r + '/' + z + '$7*' + G.EXW[j] + ')', 'IF(OR(' + z + '$7="",' + z + r + '=""),0,' + G.EXW[j] + ')']; }); f = '100*(' + q3.map(function (y) { return y[0]; }).join('+') + ')/(' + q3.map(function (y) { return y[1]; }).join('+') + ')'; }
        else f = '100*SUMPRODUCT((' + hr + '<>"")*(' + sr + '<>""),' + sr + ')/SUMPRODUCT((' + sr + '<>"")*1,' + hr + ')';
        cells.push(fn(CN(x.ps) + r, 'IF(' + any + ',"",' + f + ')', pv.ps, 6), fn(CN(x.ws) + r, 'IF(' + CN(x.ps) + r + '="","",' + CN(x.ps) + r + '*' + CN(x.ws) + '$7/100)', pv.ps == null ? '' : pv.ps * c.w[x.ci] / 100, 6));
        miss.push('SUMPRODUCT((' + hr + '<>"")*(' + sr + '=""))'); bad.push('SUMPRODUCT((' + sr + '<>"")*(' + sr + '>' + hr + '))'); });
      var ws = blocks.map(function (x) { return CN(x.ws) + r; }), IG = CN(p + 1) + r, TG = CN(p + 2) + r;
      cells.push(fn(CN(p) + r, miss.join('+'), v.miss, 4), fn(IG, 'IF(OR(' + ws.map(function (x) { return x + '=""'; }).join(',') + ',' + bad.join('+') + '>0),"",' + ws.join('+') + ')', v.ig, 6), fn(TG, 'IF(' + IG + '="","",LOOKUP(ROUND(' + IG + ',2),Table!$A$4:$A$44,Table!$B$4:$B$44))', v.grade, 7), fn(CN(p + 3) + r, desc(TG), v.grade == null ? '' : G.descriptor(v.grade), 4)); R.push(row(r, cells)); });
    R.push(row(L + 2, [str('A' + (L + 2), 'Yellow cells hold the highest possible scores. An empty score is not counted yet; type 0 for no work. A grade is final only when Missing scores is 0.')]));
    sheets.push({name: 'Term ' + tn, rows: R, cols: [5, 30].concat(Array(p - 2).fill(9), [10, 10, 10, 15]), merges: merges, freeze: ['C8', 2, 7]});
  });
  var R = [row(1, [str('A1', 'Final Grades · SY 2026–2027', 2)]), row(2, [str('A2', info, 1)]), row(7, ['No.', 'Learner', 'Term 1', 'Term 2', 'Term 3', 'Final grade', 'Descriptor', 'Remarks'].map(function (x, i) { return str(CN(i) + 7, x, 3); }))];
  c.learners.forEach(function (l, i) { var r = F + i, x = fin(c, l); R.push(row(r, [num('A' + r, i + 1, 4), str('B' + r, l.name, 8)].concat([1, 2, 3].map(function (t) { var g = x.r[t - 1]; return fn(CN(t + 1) + r, "IF('Term " + t + "'!" + gradeCol[t][1] + r + '>0,"",' + "'Term " + t + "'!" + gradeCol[t][0] + r + ')', g.done ? g.grade : '', 4); }), [fn('F' + r, 'IF(COUNT(C' + r + ':E' + r + ')=3,ROUND(AVERAGE(C' + r + ':E' + r + '),0),"")', x.f, 7), fn('G' + r, desc('F' + r), x.f == null ? '' : G.descriptor(x.f), 4), fn('H' + r, 'IF(F' + r + '="","",IF(F' + r + '>=75,"Passed","Did not meet 75"))', x.f == null ? '' : x.f >= 75 ? 'Passed' : 'Did not meet 75', 4)]))); });
  sheets.push({name: 'Final', rows: R, cols: [5, 30, 9, 9, 9, 12, 16, 18], merges: [], freeze: ['C8', 2, 7]});
  sheets.push({name: 'Table', rows: [row(1, [str('A1', 'Adjusted transmutation table, SY 2026–2027 (DepEd Order No. 015, s. 2026, Annex D)', 1)]), row(3, [str('A3', 'Initial grade from', 3), str('B3', 'Term grade', 3)])].concat(G.TABLE.map(function (v, i) { return row(4 + i, [num('A' + (4 + i), v, 6), num('B' + (4 + i), 60 + i, 4)]); })), cols: [18, 12], merges: []});
  var z = new JSZip();
  z.file('[Content_Types].xml', X + '<Types xmlns="' + O + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>');
  z.file('_rels/.rels', X + '<Relationships xmlns="' + O + 'package/2006/relationships"><Relationship Id="rId1" Type="' + O + 'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
  z.file('xl/workbook.xml', X + '<workbook xmlns="' + O + 'spreadsheetml/2006/main" xmlns:r="' + O + 'officeDocument/2006/relationships"><sheets>' + sheets.map(function (s, i) { return '<sheet name="' + s.name + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>');
  z.file('xl/_rels/workbook.xml.rels', X + '<Relationships xmlns="' + O + 'package/2006/relationships">' + sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + O + 'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId9" Type="' + O + 'officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
  z.file('xl/styles.xml', styles);
  sheets.forEach(function (s, i) { z.file('xl/worksheets/sheet' + (i + 1) + '.xml', X + '<worksheet xmlns="' + O + 'spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' + (s.freeze ? '<sheetViews><sheetView workbookViewId="0"><pane xSplit="' + s.freeze[1] + '" ySplit="' + s.freeze[2] + '" topLeftCell="' + s.freeze[0] + '" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>' : '') + '<cols>' + s.cols.map(function (w, j) { return '<col min="' + (j + 1) + '" max="' + (j + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' + s.rows.join('') + '</sheetData>' + (s.merges.length ? '<mergeCells count="' + s.merges.length + '">' + s.merges.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join('') + '</mergeCells>' : '') + '<pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>'); });
  return z.generateAsync({type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
$('xlsx').onclick = async function () { if (!window.JSZip) { $('oMsg').textContent = 'Still loading. Try again in a moment.'; return; } this.disabled = true;
  try { dl(await book(C()), 'Class record ' + label(C()).replace(/ · /g, ' ') + '.xlsx'); $('oMsg').textContent = '✓ Excel file downloaded.'; track('grades_made', {grade: String(C().grade), subject: 'Class record'}); track('download', {detail: 'grades-xlsx'}); } catch (e) { $('oMsg').textContent = 'The Excel file could not be made. Please try again.'; } this.disabled = false; };
$('print').onclick = function () { var c = C(), w = window.open('', '_blank'); if (!w) { $('oMsg').textContent = 'Allow pop-ups for this page to print.'; return; } var th, tr;
  if (S.term === 4) { th = ['Term 1', 'Term 2', 'Term 3', 'Final grade', 'Descriptor']; tr = finalRows(c).map(function (x) { return [x.l.name].concat(x.t, [x.f == null ? '' : x.f, x.f == null ? '' : G.descriptor(x.f)]); }); }
  else { var t = T(), cs = cols(t); th = cs.map(function (x) { return x.n + (G.has(t[x.k][x.i]) ? '<br>/' + t[x.k][x.i] : ''); }).concat(['Initial', 'Term grade', 'Descriptor']); tr = c.learners.map(function (l) { var r = calc(c, S.term, l), s = sc(t, l.id); return [l.name].concat(cs.map(function (x) { return s[x.k][x.i]; }), [n2(r.ig), r.grade == null ? '' : r.grade + (r.done ? '' : '*'), r.grade == null ? '' : G.descriptor(r.grade)]); }); }
  var title = (S.term === 4 ? 'Final Grades' : 'Class Record, Term ' + S.term) + ' · ' + label(c);
  w.document.write('<title>' + esc(title) + '</title><style>@page{size:landscape;margin:12mm}body{font:10pt Arial,sans-serif}table{border-collapse:collapse;width:100%}th,td{border:1px solid #888;padding:3px 5px;text-align:center}td:nth-child(2){text-align:left}thead{display:table-header-group}tr{break-inside:avoid}</style><h2 style="font-size:13pt">' + esc(title) + '</h2><table><thead><tr><th>No.</th><th>Learner</th>' + th.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + tr.map(function (r, i) { return '<tr><td>' + (i + 1) + '</td>' + r.map(function (v) { return '<td>' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table><p>* Some scores are still missing.</p><p>Prepared by: ______________________ &nbsp;&nbsp; Checked by: ______________________</p><p style="color:#777;font-size:8pt">Made with GuroPrep · guroprep.com</p>');
  w.document.close(); w.focus(); w.print(); track('grades_made', {grade: String(c.grade), subject: 'Class record'}); track('download', {detail: 'grades-print'}); };
$('toRem').onclick = function () { var c = C(), f = S.term === 4, rows = c.learners.map(function (l) { var x = f ? fin(c, l).f : calc(c, S.term, l).grade; return {name: l.name, grade: x}; });
  try { st.setItem('gpToRemarks', JSON.stringify({grade: c.grade, term: f ? 3 : S.term, rows: rows})); location.href = './remarks.html'; } catch (e) { $('oMsg').textContent = 'This browser blocked saving, so the class could not be sent to the remarks page.'; } };
$('backup').onclick = function () { dl(new Blob([JSON.stringify({guroprep: 'class-record', v: 1, classes: S.classes})], {type: 'application/json'}), 'GuroPrep class records ' + new Date().toISOString().slice(0, 10) + '.json'); $('oMsg').textContent = '✓ Backup saved. It contains names and scores, so keep it private.'; };
$('restore').onclick = function () { $('file').click(); };
$('file').onchange = async function () { var f = this.files[0]; this.value = ''; if (!f) return; try { var o = JSON.parse(await f.text()); if (o.guroprep !== 'class-record' || !Array.isArray(o.classes)) throw 0; var n = 0; o.classes.map(tidy).forEach(function (c) { if (S.classes.some(function (x) { return x.id === c.id; })) { c.id = uid(); c.section = (c.section + ' (from backup)').slice(0, 60); } S.classes.push(c); S.cur = c.id; n++; });
    S.classes = S.classes.filter(function (c) { return c.learners.length || c.subject || c.id === S.cur; }); save(); all(); $('oMsg').textContent = '✓ Opened ' + n + ' class' + (n === 1 ? '' : 'es') + ' from the backup.'; } catch (e) { $('oMsg').textContent = 'This is not a GuroPrep class record backup.'; } };
$('delC').onclick = function () { var c = C(); if (!confirm('Remove "' + label(c) + '" with all its scores from this device?')) return; S.classes = S.classes.filter(function (x) { return x !== c; }); if (!S.classes.length) S.classes.push(blankClass()); S.cur = S.classes[0].id; save(); all(); };

$('tbl').innerHTML = '<tr><th>Term grade</th><th>Descriptor</th></tr><tr><td>90–100</td><td>Advancing</td></tr><tr><td>80–89</td><td>Benchmarking</td></tr><tr><td>75–79</td><td>Connecting</td></tr><tr><td>65–74</td><td>Developing</td></tr><tr><td>64 and below</td><td>Emerging</td></tr>';
window.gpClassBook = book; /* used by the tests */
all();
})();
