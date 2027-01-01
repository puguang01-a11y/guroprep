/* GuroPrep Class record: the numbers (no screen code). Source: DepEd Order No. 015, s. 2026 (weights, Annex D steps and the
   adjusted transmutation table for SY 2026–2027 only). From SY 2027–2028 the order ends transmutation for Grades 4–12 (zero-based
   grading): update TABLE use and the weights here before the next school year. */
(function (root) {
  'use strict';
  /* Lowest initial grade of each band, for term grades 60, 61 … 100 */
  var TABLE = [0, 4.68, 9.35, 14.01, 18.68, 23.35, 28.01, 32.68, 37.34, 42.01, 46.67, 51.34, 56.01, 60.67, 65.34,
    70, 71.18, 72.36, 73.54, 74.72, 75.9, 77.08, 78.26, 79.44, 80.62, 81.8, 82.98, 84.16, 85.34, 86.52, 87.7, 88.88, 90.06, 91.24, 92.42, 93.6, 94.78, 95.96, 97.14, 98.32, 99.5];
  var r2 = function (v) { return Math.round((v + 1e-9) * 100) / 100; };
  function transmute(ig) { var v = r2(ig), g = 60; for (var i = 0; i < TABLE.length; i++) if (v >= TABLE[i]) g = 60 + i; return g; }
  var DESC = [[90, 'Advancing'], [80, 'Benchmarking'], [75, 'Connecting'], [65, 'Developing'], [0, 'Emerging']];
  function descriptor(g) { for (var i = 0; i < DESC.length; i++) if (g >= DESC[i][0]) return DESC[i][1]; }
  /* [Written works, Performance tasks, Examinations] */
  var K = function (a, b) { return function (g) { return g >= a && g <= b; }; };
  var PRESETS = [
    ['g23', K(2, 3), 'All learning areas', [20, 50, 30]],
    ['acad', K(4, 10), 'English, Filipino, Mathematics, Science, AP, GMRC / Values Education', [20, 50, 30]],
    ['tle', K(4, 10), 'EPP / TLE and MAPEH', [20, 60, 20]],
    ['core', K(11, 12), 'Strengthened SHS: core subjects and other academic electives', [20, 50, 30]],
    ['field', K(11, 12), 'Strengthened SHS: Field Exposure, Arts Apprenticeship, Creative Production', [15, 70, 15]],
    ['arts', K(11, 12), 'Strengthened SHS: Arts, Sports, Health and Wellness electives', [20, 60, 20]],
    ['res', K(11, 12), 'Strengthened SHS: Research electives, Design and Innovation', [40, 60, 0]],
    ['tech', K(11, 12), 'Strengthened SHS: TechPro electives', [15, 65, 20]],
    ['wi', K(11, 12), 'Strengthened SHS: Work Immersion', [20, 80, 0]],
    ['o1', K(12, 12), 'Old SHS curriculum: core subjects', [25, 50, 25]],
    ['o2', K(12, 12), 'Old SHS curriculum: other academic track subjects', [25, 45, 30]],
    ['o3', K(12, 12), 'Old SHS curriculum: academic Work Immersion, Research, Simulation, Exhibit', [35, 40, 25]],
    ['o4', K(12, 12), 'Old SHS curriculum: TVL, Sports, Arts and Design subjects', [20, 60, 20]],
    ['own', K(2, 12), 'My own weights', null]];
  var EXW = [30, 30, 40];   /* Summative Test 1, Summative Test 2, Term Examination */
  var has = function (v) { return v !== '' && v != null && isFinite(v); };

  /* One component. An empty score means "not recorded yet": it is left out and counted as missing. No work = type 0. */
  function part(hps, sc, exam) {
    var sum = 0, top = 0, miss = 0, bad = 0, used = 0;
    hps.forEach(function (h, i) {
      if (!(has(h) && +h > 0)) { if (has(sc[i])) bad++; return; }
      if (!has(sc[i])) { miss++; return; }
      var s = +sc[i]; if (s < 0 || s > +h) { bad++; return; }
      used++;
      if (exam) { sum += s / +h * EXW[i]; top += EXW[i]; } else { sum += s; top += +h; }
    });
    return {ps: used ? 100 * sum / top : null, sum: sum, top: top, miss: miss, bad: bad, used: used, cols: hps.filter(function (h) { return has(h) && +h > 0; }).length};
  }
  /* t = {ww:[HPS], pt:[HPS], ex:[HPS ×3]}, s = {ww:[], pt:[], ex:[]}, w = weights */
  function term(t, s, w) {
    s = s || {};
    var p = {ww: part(t.ww, s.ww || []), pt: part(t.pt, s.pt || []), ex: part(t.ex, s.ex || [], true)}, keys = ['ww', 'pt', 'ex'];
    var need = keys.filter(function (k, i) { return w[i] > 0; }), miss = 0, bad = 0, none = false, ig = 0;
    need.forEach(function (k) { miss += p[k].miss; bad += p[k].bad; if (p[k].ps == null) none = true; else ig += p[k].ps * w[keys.indexOf(k)] / 100; });
    var ok = !none && !bad;
    return {ww: p.ww, pt: p.pt, ex: p.ex, miss: miss, bad: bad, ig: ok ? ig : null, grade: ok ? transmute(ig) : null, done: ok && !miss,
      any: need.some(function (k) { return p[k].used; })};
  }
  function final(list) { return list.length === 3 && list.every(function (x) { return x != null; }) ? Math.round((list[0] + list[1] + list[2]) / 3) : null; }
  /* Mean and MPS of one column, from the learners with a valid score */
  function column(h, scores) {
    if (!(has(h) && +h > 0)) return null;
    var v = scores.filter(function (x) { return has(x) && +x >= 0 && +x <= +h; }).map(Number); if (!v.length) return null;
    var m = v.reduce(function (a, b) { return a + b; }, 0) / v.length; return {n: v.length, mean: m, mps: 100 * m / +h};
  }
  var api = {TABLE: TABLE, EXW: EXW, PRESETS: PRESETS, transmute: transmute, descriptor: descriptor, term: term, final: final, column: column, has: has, r2: r2};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GPGrades = api;
})(this);
