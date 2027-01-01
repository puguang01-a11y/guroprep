/* GuroPrep usage statistics: no cookies, no ID, no personal data.
   Sends only the page name and simple events (e.g. "lesson prepared, Grade 5 · Mathematics").
   To count how many devices try GuroPrep and keep using it, this browser keeps a small usage counter
   on the teacher's own device (this month, the weeks with use, how many lessons this month). The counter
   itself is never sent: only the signals "first use", "first use this month" and "steady use this month",
   each at most once, with no ID, name or IP address stored. */
(function () {
  /* The site owner's own browsers are not counted: admin.html sets 'gpNoTrack' after login (it can be switched off there). */
  var OFF = false;
  try { OFF = window.localStorage.getItem('gpNoTrack') === '1'; } catch (e) {}
  function send(data) {
    try {
      if (OFF || location.protocol === 'file:') return;
      var body = JSON.stringify(data);
      if (navigator.sendBeacon) navigator.sendBeacon('/api/stats/event', new Blob([body], {type: 'application/json'}));
      else fetch('/api/stats/event', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: body, keepalive: true});
    } catch (e) {}
  }

  /* ---- Usage counter on this device (localStorage 'gpUsage'). If storage is not available, nothing extra is sent. ---- */
  var ACTIVE = {lesson_prepared: 1, workspace_prepare: 1, weekly_pack: 1, test_made: 1, game_made: 1, items_analyzed: 1, ai_draft: 1, download: 1, remarks_made: 1, grades_made: 1, aral_made: 1, activity_made: 1};
  var LESSON = {lesson_prepared: 1, workspace_prepare: 1, weekly_pack: 1, test_made: 1, game_made: 1, items_analyzed: 1};
  var UKEY = 'gpUsage', st = null, usage = null, lessonThisVisit = false;
  function phNow() { return new Date(Date.now() + 8 * 3600000); } /* Philippine time (UTC+8), same as the server */
  function isoWeek(d) {
    var t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())), day = (t.getUTCDay() + 6) % 7;
    t.setUTCDate(t.getUTCDate() - day + 3);
    var y = t.getUTCFullYear(), w1 = new Date(Date.UTC(y, 0, 4));
    return y + '-W' + ('0' + (1 + Math.round(((t - w1) / 864e5 - 3 + ((w1.getUTCDay() + 6) % 7)) / 7))).slice(-2);
  }
  /* A browser that already has saved GuroPrep work was used before the counter existed: not a new device. */
  function usedBefore() {
    try {
      var a = JSON.parse(st.getItem('guroprep.v3') || 'null'); if (a && a.S && a.S.lesson) return true;
      var b = JSON.parse(st.getItem('guroprep-lessons') || 'null'); if (b && b.length) return true;
      var c = JSON.parse(st.getItem('guroprep-v1') || 'null'); if (c && c.draft && c.draft.plan) return true;
      var w = JSON.parse(st.getItem('guroprep.weekly.v1') || 'null'); if (w && Object.keys(w).length) return true;
      return !!st.getItem('gpAiClient');
    } catch (e) { return false; }
  }
  try {
    st = window.localStorage;
    var raw = st.getItem(UKEY), u = raw ? JSON.parse(raw) : null;
    if (!u || typeof u !== 'object') { u = {v: 1, prior: usedBefore() ? 1 : 0}; }
    if (typeof u.m !== 'string') u.m = '';
    if (!Array.isArray(u.w)) u.w = [];
    if (typeof u.n !== 'number') u.n = 0;
    if (!u.sent || typeof u.sent !== 'object') u.sent = {};
    st.setItem(UKEY, JSON.stringify(u));
    usage = u;
  } catch (e) { usage = null; }
  function countUse(type) {
    if (!usage || !ACTIVE[type]) return;
    try {
      var now = phNow(), m = now.toISOString().slice(0, 7), wk = isoWeek(now), out = [];
      if (usage.m !== m) { usage.m = m; usage.w = []; usage.n = 0; }
      if (usage.w.indexOf(wk) < 0) usage.w.push(wk);
      /* Lessons this month: each prepared lesson or weekly pack; a download or AI draft counts only if nothing was prepared on this visit (e.g. a saved lesson reopened). */
      if (LESSON[type] || !lessonThisVisit) { usage.n++; lessonThisVisit = true; }
      /* Came back: this device was used on an earlier day (or has older saved GuroPrep work) and is used again today. */
      var day = now.toISOString().slice(0, 10);
      if (usage.d !== day) { if (usage.d || usage.sent.first || usage.prior) out.push('dev_back'); usage.d = day; }
      if (!usage.sent.first) { usage.sent.first = 1; if (!usage.prior) out.push('dev_new'); }
      if (usage.sent.month !== m) { usage.sent.month = m; out.push('dev_month'); }
      if (usage.sent.steady !== m && usage.w.length >= 2 && usage.n >= 3) { usage.sent.steady = m; out.push('dev_steady'); }
      st.setItem(UKEY, JSON.stringify(usage)); /* saved first: if the device cannot save, nothing is sent */
      for (var i = 0; i < out.length; i++) send({type: out[i]});
    } catch (e) {}
  }

  window.gpTrack = function (type, extra) {
    var d = {type: type};
    if (extra) for (var k in extra) d[k] = extra[k];
    send(d);
    countUse(type);
    if (type === 'download' && window.gpJobAfterDownload) gpJobAfterDownload();
  };
  var page = document.documentElement.getAttribute('data-page') ||
    (location.pathname.replace(/^.*\//, '').replace(/\.html$/, '') || 'home');
  if (page === 'index') page = 'home';
  /* Where the visitor came from: only one word is sent (facebook, google, direct...), never the address itself. */
  function source() {
    var q = location.search, r = '';
    if (/[?&]fbclid=/.test(q)) return 'facebook';
    var u = /[?&]utm_source=([^&#]+)/.exec(q);
    try { r = u ? decodeURIComponent(u[1]).toLowerCase() : (document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ''); } catch (e) { r = ''; }
    if (!r) return 'direct';
    if (!u && r === location.hostname) return 'direct';
    if (/messenger/.test(r)) return 'messenger';
    if (/facebook|^fb$|(^|\.)fb\./.test(r)) return 'facebook';
    if (/google/.test(r)) return 'google';
    if (/bing|yahoo|duckduckgo|ecosia|yandex|baidu/.test(r)) return 'search';
    if (/viber/.test(r)) return 'viber';
    return 'other';
  }
  send({type: 'view', page: page, src: source()});
  /* Anonymous feedback button on every page (see feedback.js). */
  if (location.protocol !== 'file:' && !window.gpFeedbackLoaded) { var fb = document.createElement('script'); fb.src = '/feedback.js'; fb.defer = true; document.head.appendChild(fb);
    var jb = document.createElement('script'); jb.src = '/job-card.js'; jb.defer = true; document.head.appendChild(jb); }   /* hiring card, see job-card.js */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href*="careers.html"]') : null;
    if (a && page !== 'careers') { var from = /[?&]from=([a-z]+)/.exec(a.getAttribute('href')); send({type: 'apply_click', detail: from ? from[1] : 'text'}); }
  });
})();
