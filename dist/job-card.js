/* Move Up Academy hiring card (loaded on every page by track.js, like feedback.js).
   Places: "home" (between the grade picker and the tools), "tools" (end of Classroom tools), "lesson" (end of each Google lesson page),
   "remarks" (end of the page) and "download" (small card after a file was downloaded).
   Rules, so that it stays welcome: always marked "Hiring", one card per page, never on worksheets or in files,
   the download card shows at most once a day, and "Not now" hides it for 14 days on this device. Hidden without internet.
   Counted by place in admin.html: job_view (seen) and apply_click (clicked). Every sentence below is also on careers.html:
   change both together. To switch the cards off, set ON = false. */
(function () {
  var ON = true, KEY = 'gpJob.v1', DAY = 864e5;
  if (!ON || window.gpJobLoaded || location.protocol === 'file:') return; window.gpJobLoaded = true;
  var page = document.documentElement.getAttribute('data-page') || (location.pathname.replace(/^.*\//, '').replace(/\.html$/, '') || 'home');
  if (page === 'index') page = 'home';
  var PLACE = {home: 'home', 'classroom-tools': 'tools', lesson: 'lesson', remarks: 'remarks'}[page]; if (!PLACE) return;
  function mem() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function keep(k, v) { try { var o = mem(); o[k] = v; localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  var css = document.createElement('style');
  css.textContent = '.gpjob{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:space-between;margin:22px 0;padding:18px 20px;border:1px solid #e3c77a;border-left:6px solid #e0a526;border-radius:14px;background:#fffaeb;color:#2b2a20;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left}' +
    '.gpjob>div{flex:1 1 300px}.gpjob small{display:inline-block;font-weight:700;font-size:.8rem;color:#6b4a00;background:#fbe7b2;border-radius:6px;padding:2px 8px;margin-bottom:5px}.gpjob b{display:block;font-size:1.12rem;line-height:1.3;margin-bottom:3px}.gpjob span{font-size:.95rem;color:#4d4a3a}' +
    '.gpjob a,.gpjob a:visited{flex:0 0 auto;display:inline-flex;align-items:center;min-height:44px;padding:8px 20px;border-radius:999px;background:#1d5c49;color:#fff!important;font-weight:700;text-decoration:none!important}.gpjob a:hover{background:#174a3b}' +
    '.gpjob button{border:0;background:none;color:#4d4a3a;font:inherit;font-size:.92rem;text-decoration:underline;cursor:pointer;min-height:44px;padding:0 8px}.gpjob :focus-visible{outline:3px solid #f2b705;outline-offset:2px}' +
    '.gpjob.pop{position:fixed;right:16px;bottom:76px;z-index:8000;width:min(370px,calc(100vw - 32px));box-sizing:border-box;margin:0;box-shadow:0 10px 34px rgba(27,36,51,.28)}.gpjob.pop>div{flex-basis:100%}' +
    '@media(max-width:520px){.gpjob.pop{padding:14px 16px}}@media print{.gpjob{display:none!important}}';
  document.head.appendChild(css);
  function send(type, place) { if (window.gpTrack) gpTrack(type, {detail: place}); }
  function card(place, pop) {
    var d = document.createElement('aside'); d.className = 'gpjob' + (pop ? ' pop' : ''); d.setAttribute('aria-label', 'Hiring: online English teachers');
    d.innerHTML = '<div><small>💼 Hiring · Move Up Academy</small><b>' + (pop ? 'Teach English online: ₱80–₱180 per class' : 'Teach English online: ₱80–₱180 per class') + '</b><span>' +
      (pop ? 'One-on-one, 25 or 40 minutes, from home. Evenings and weekends, outside your school hours. <strong>IELTS/TOEFL: ₱200–₱300.</strong>' : 'One-on-one classes of 25 or 40 minutes from home, with learners in China in the same time zone. Many classes are in the evening and on weekends, outside your school hours. Lesson materials are provided. <strong>IELTS and TOEFL teachers: ₱200–₱300 per 40-minute class.</strong>') +
      '</span></div><a href="/careers.html?from=' + place + '">See the job and apply</a>' + (pop ? '<button type="button">Not now</button>' : '');
    return d;
  }
  /* "Seen" = at least half of the card was on the screen; once per place, device and day. */
  function watch(d, place) {
    function seen() { var t = Math.floor(Date.now() / DAY), o = mem(); if (o['v_' + place] === t) return; keep('v_' + place, t); send('job_view', place); }
    if (!('IntersectionObserver' in window)) return seen();
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); seen(); } }, {threshold: .5}); io.observe(d);
  }
  function inline() {
    if (navigator.onLine === false) return;
    var d = card(PLACE), at;
    if (PLACE === 'home' && (at = document.querySelector('.more-ways') || document.querySelector('section.start'))) at.insertAdjacentElement('beforebegin', d);
    else if (PLACE === 'tools' && (at = document.querySelector('.wrap > footer'))) at.insertAdjacentElement('beforebegin', d);
    else if (PLACE === 'lesson' && (at = document.querySelector('main .nav'))) at.insertAdjacentElement('beforebegin', d);
    else if ((at = document.querySelector('main'))) at.appendChild(d); else return;
    watch(d, PLACE);
  }
  /* ---- "Join our Facebook group" (GuroPrep Teachers). One line on the main pages, and the small card after a download
     takes turns with the hiring card: group first, hiring the next time, so a teacher never sees both at once. ---- */
  var GROUP = 'https://www.facebook.com/groups/1133676079672084/';
  css.textContent += '.gpgrp{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;margin:16px 0;padding:12px 18px;border:1px solid #b9cfe8;border-radius:14px;background:#eff5fc;color:#17324d;font:15.5px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left}.gpgrp span{flex:1 1 260px}.gpgrp a,.gpgrp a:visited,.gpjob.grp a,.gpjob.grp a:visited{display:inline-flex;align-items:center;min-height:44px;padding:8px 18px;border-radius:999px;background:#1557b0;color:#fff!important;font-weight:700;text-decoration:none!important}.gpjob.grp{border-color:#b9cfe8;border-left-color:#1557b0;background:#eff5fc}.gpjob.grp small{background:#d5e5f8;color:#123f7a}@media print{.gpgrp{display:none!important}}';
  function groupLink(a, place) { a.href = GROUP; a.target = '_blank'; a.rel = 'noopener'; a.addEventListener('click', function () { keep('grp', Date.now()); send('group_click', place); }); }
  function groupLine() {
    if (navigator.onLine === false) return;
    var d = document.createElement('div'); d.className = 'gpgrp';
    d.innerHTML = '<span>👥 <b>GuroPrep Teachers</b> on Facebook: ask for help, share ideas and request features.</span><a>Join the group</a>';
    groupLink(d.querySelector('a'), PLACE);
    var at = document.querySelector('aside.gpjob:not(.pop)');
    if (PLACE === 'home') at = document.querySelector('[data-share]') || at;
    if (at) at.insertAdjacentElement('afterend', d);
  }
  function groupCard() {
    var d = document.createElement('aside'); d.className = 'gpjob pop grp'; d.setAttribute('aria-label', 'GuroPrep Teachers Facebook group');
    d.innerHTML = '<div><small>👥 Facebook group</small><b>Join GuroPrep Teachers</b><span>Ask for help, share ideas, and tell us what to add next. Free for all teachers.</span></div><a>Join the group</a><button type="button">Not now</button>';
    groupLink(d.querySelector('a'), 'download'); return d;
  }
  var open = null;
  window.gpJobAfterDownload = function () {
    var o = mem(), now = Date.now();
    if (open || navigator.onLine === false || (o.pop && now - o.pop < DAY)) return;
    var jobOk = !(o.no && now - o.no < 14 * DAY) && !(o.go && now - o.go < 14 * DAY), grpOk = !o.grp && !(o.gno && now - o.gno < 30 * DAY);
    if (!jobOk && !grpOk) return;
    var grp = grpOk && (!jobOk || o.lastPop !== 'grp');
    setTimeout(function () {
      if (open) return; keep('pop', Date.now()); keep('lastPop', grp ? 'grp' : 'job'); open = grp ? groupCard() : card('download', true);
      open.querySelector('button').onclick = function () { keep(grp ? 'gno' : 'no', Date.now()); open.remove(); open = null; };
      document.body.appendChild(open); if (!grp) watch(open, 'download');
    }, 2500);
  };
  document.addEventListener('click', function (e) { var a = e.target && e.target.closest ? e.target.closest('a[href*="careers.html"]') : null; if (a) keep('go', Date.now()); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { inline(); groupLine(); }); else { inline(); groupLine(); }
})();
