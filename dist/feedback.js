/* GuroPrep teacher feedback window (anonymous).
   Loaded on every page by track.js. Adds a "Feedback" button; the message goes to /api/feedback
   and is read by the GuroPrep team in admin.html. No name is asked; contact is optional. */
(function () {
  if (window.gpFeedbackLoaded || location.protocol === 'file:' && !window.gpFeedbackTest) return;
  window.gpFeedbackLoaded = true;
  var page = document.documentElement.getAttribute('data-page') || (location.pathname.replace(/^.*\//, '').replace(/\.html$/, '') || 'home');
  if (page === 'admin' || page === 'careers' || page === 'careers-thanks') return;
  var CSS = '.gpfb-btn{position:fixed;left:14px;bottom:18px;z-index:9000;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:10px 16px;border:0;border-radius:999px;background:#20604c;color:#fff;font:600 15px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 4px 14px rgba(27,36,51,.28);cursor:pointer}' +
    '.gpfb-btn:hover{background:#184c3c}.gpfb-btn:focus-visible,.gpfb-panel :focus-visible{outline:3px solid #f2b705;outline-offset:2px}' +
    '.gpfb-back{position:fixed;inset:0;z-index:9001;background:rgba(20,30,28,.45);display:flex;align-items:flex-end;justify-content:flex-start;padding:14px}' +
    '.gpfb-panel{width:min(420px,100%);max-height:calc(100vh - 28px);overflow:auto;background:#fff;color:#1b2433;border-radius:16px;padding:18px 18px 16px;box-shadow:0 12px 40px rgba(0,0,0,.3);font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '.gpfb-panel h2{margin:0 0 4px;font-size:1.15rem;color:#153d32}.gpfb-panel p{margin:0 0 10px;color:#44554d;font-size:.93rem}' +
    '.gpfb-types{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px;padding:0;border:0}.gpfb-types legend{padding:0;margin-bottom:6px;font-weight:650}' +
    '.gpfb-types label{display:inline-flex;align-items:center;min-height:40px;padding:6px 12px;border:1px solid #b6c9bb;border-radius:999px;cursor:pointer;font-weight:600;background:#fff}' +
    '.gpfb-types input{position:absolute;opacity:0;pointer-events:none}.gpfb-types label.on{background:#20604c;border-color:#20604c;color:#fff}' +
    '.gpfb-panel label.f{display:block;font-weight:650;margin:8px 0 4px}.gpfb-panel textarea,.gpfb-panel input[type=text]{width:100%;box-sizing:border-box;border:1px solid #b6c9bb;border-radius:10px;padding:10px;font:inherit;color:inherit;background:#fff}' +
    '.gpfb-panel textarea{min-height:120px;resize:vertical}.gpfb-row{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}' +
    '.gpfb-row button{min-height:44px;padding:8px 18px;border-radius:999px;border:1px solid #b6c9bb;background:#fff;color:#153d32;font:inherit;font-weight:650;cursor:pointer}' +
    '.gpfb-row .send{background:#20604c;border-color:#20604c;color:#fff}.gpfb-row button[disabled]{opacity:.6;cursor:default}' +
    '.gpfb-msg{margin-top:8px;font-size:.92rem;color:#a12b2b;min-height:1.2em}.gpfb-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
    '.gpfb-done{text-align:center;padding:12px 4px}.gpfb-done b{display:block;font-size:1.1rem;color:#153d32;margin-bottom:6px}' +
    '.gpfb-space{height:72px}@media print{.gpfb-space{display:none}}' +
    '@media (max-width:520px){.gpfb-btn span{display:none}.gpfb-btn{padding:10px 14px}}@media print{.gpfb-btn,.gpfb-back{display:none!important}}';
  var TYPES = [['problem', '⚠️ Problem'], ['suggestion', '💡 Suggestion'], ['feature', '➕ New feature'], ['other', '💬 Other']];
  var back, lastFocus, btn;
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function close() { if (back) { back.remove(); back = null; if (lastFocus) lastFocus.focus(); } }
  function open(prefill) {
    if (back) return;
    lastFocus = document.activeElement;
    back = el('div', 'gpfb-back');
    var panel = el('form', 'gpfb-panel');
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-labelledby', 'gpfbTitle'); panel.noValidate = true;
    panel.innerHTML = '<h2 id="gpfbTitle">Tell us what you need</h2>' +
      '<p>Found a problem? Need a new feature? Your feedback is <b>anonymous</b>. We read every message and use it to improve GuroPrep.</p>' +
      '<fieldset class="gpfb-types"><legend>What is it about?</legend>' + TYPES.map(function (t, i) { return '<label class="' + (i === 1 ? 'on' : '') + '"><input type="radio" name="gpfbType" value="' + t[0] + '"' + (i === 1 ? ' checked' : '') + '>' + t[1] + '</label>'; }).join('') + '</fieldset>' +
      '<label class="f" for="gpfbText">Your message</label><textarea id="gpfbText" maxlength="2000" placeholder="e.g. Please add Grade 8 Filipino worksheets. / The Word file does not open on my phone."></textarea>' +
      '<label class="f" for="gpfbContact">Want a reply? (optional)</label><input type="text" id="gpfbContact" maxlength="120" placeholder="Email or Facebook name. Leave blank to stay anonymous." autocomplete="off">' +
      '<div class="gpfb-hp" aria-hidden="true"><label>Website <input type="text" id="gpfbWeb" tabindex="-1" autocomplete="off"></label></div>' +
      '<div class="gpfb-msg" role="alert"></div>' +
      '<div class="gpfb-row"><button type="button" data-x>Cancel</button><button type="submit" class="send">Send feedback</button></div>';
    back.appendChild(panel); document.body.appendChild(back);
    var text = panel.querySelector('#gpfbText'), msg = panel.querySelector('.gpfb-msg'), send = panel.querySelector('.send');
    if (typeof prefill === 'string' && prefill) text.value = prefill.slice(0, 2000);
    text.focus();
    text.addEventListener('input', function () { msg.textContent = ''; });
    panel.addEventListener('change', function (e) { if (e.target.name === 'gpfbType') { var ls = panel.querySelectorAll('.gpfb-types label'); for (var i = 0; i < ls.length; i++) ls[i].classList.toggle('on', ls[i].contains(e.target)); } });
    back.addEventListener('mousedown', function (e) { if (e.target === back) close(); });
    panel.querySelector('[data-x]').onclick = close;
    back.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      var f = panel.querySelectorAll('input[type=radio]:checked,textarea,input[type=text]:not(#gpfbWeb),button'); var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    panel.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = text.value.trim();
      if (m.length < 5) { msg.textContent = 'Please write a few words so we can understand your feedback.'; text.focus(); return; }
      send.disabled = true; send.textContent = 'Sending…'; msg.textContent = '';
      var body = {type: panel.querySelector('input[name=gpfbType]:checked').value, message: m, contact: panel.querySelector('#gpfbContact').value.trim(),
        page: (location.pathname + location.hash).slice(0, 160), website: panel.querySelector('#gpfbWeb').value};
      fetch('/api/feedback', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)})
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || 'not sent'); }); })
        .then(function () {
          panel.innerHTML = '<div class="gpfb-done"><b>Salamat! Feedback sent. 🙏</b><p>We read every message and will act on it as soon as we can.</p><div class="gpfb-row" style="justify-content:center"><button type="button" class="send" data-x>Close</button></div></div>';
          var c = panel.querySelector('[data-x]'); c.onclick = close; c.focus();
        })
        .catch(function (err) {
          send.disabled = false; send.textContent = 'Send feedback';
          msg.textContent = /several messages/.test(err.message) || /few words/.test(err.message) ? err.message : 'Could not send. Please check your internet and try again. Your message is still here.';
        });
    });
  }
  function init() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    btn = el('button', 'gpfb-btn', '💬 <span>Feedback</span>'); btn.type = 'button'; btn.setAttribute('aria-label', 'Send feedback to GuroPrep'); btn.onclick = open;
    document.body.appendChild(btn);
    /* room at the end of the page so the button never hides the last line or footer links */
    var sp = el('div', 'gpfb-space'); sp.setAttribute('aria-hidden', 'true'); document.body.appendChild(sp);
    var links = document.querySelectorAll('[data-feedback]'); for (var i = 0; i < links.length; i++) links[i].addEventListener('click', function (e) { e.preventDefault(); open(); });
  }
  window.gpFeedbackOpen = open;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
