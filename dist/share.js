/* GuroPrep "Share with a co-teacher" buttons.
   Put <div data-share></div> (optional data-share-url / data-share-text) where the buttons should appear.
   Phones get the system share sheet (Messenger, Viber, Facebook, SMS...); every device also gets direct buttons. */
(function () {
  var CSS = '.gp-share{margin:18px 0;padding:14px 16px;border:1px dashed #9fbfae;border-radius:14px;background:#f8fbf8}' +
    '.gp-share b{display:block;margin-bottom:8px;color:#153d32}.gp-share .row{display:flex;flex-wrap:wrap;gap:8px}' +
    '.gp-share a,.gp-share button{display:inline-flex;align-items:center;gap:6px;min-height:42px;padding:8px 14px;border-radius:999px;border:1px solid #b6c9bb;background:#fff;color:#153d32;font:inherit;font-size:.95rem;font-weight:650;text-decoration:none;cursor:pointer}' +
    '.gp-share .main{background:#20604c;border-color:#20604c;color:#fff}.gp-share small{display:block;margin-top:8px;color:#456154}';
  function canon() { var l = document.querySelector('link[rel=canonical]'); return l ? l.href : location.origin + location.pathname; }
  function track(how) { if (window.gpTrack) window.gpTrack('share', {detail: how}); }
  function build(box) {
    var url = box.getAttribute('data-share-url') || canon();
    var text = box.getAttribute('data-share-text') || 'Free DepEd-aligned lesson plans, worksheets and answer keys. No sign-up:';
    var enc = encodeURIComponent, mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    var h = '<b>' + (box.getAttribute('data-share-title') || '📤 Share with a co-teacher') + '</b><div class="row">';
    if (navigator.share) h += '<button type="button" class="main" data-how="native">Share…</button>';
    if (mobile) h += '<a data-how="messenger" href="fb-messenger://share/?link=' + enc(url) + '">💬 Messenger</a>';
    h += '<a data-how="viber" href="viber://forward?text=' + enc(text + ' ' + url) + '">📱 Viber</a>' +
      '<a data-how="facebook" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + enc(url) + '">👍 Facebook</a>' +
      '<button type="button" data-how="copy">🔗 Copy link</button></div><small hidden></small>';
    box.className = 'gp-share'; box.innerHTML = h;
    box._gp = {url: url, text: text};
    if (box._gpBound) return;
    box._gpBound = true;
    box.addEventListener('click', function (e) {
      var url = box._gp.url, text = box._gp.text, note = box.querySelector('small');
      var el = e.target.closest('[data-how]'); if (!el) return;
      var how = el.getAttribute('data-how'); track(how);
      if (how === 'native') { e.preventDefault(); navigator.share({title: document.title, text: text, url: url}).catch(function () {}); }
      if (how === 'copy') {
        e.preventDefault();
        var done = function () { note.hidden = false; note.textContent = 'Link copied. Paste it in your group chat.'; };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { prompt('Copy this link:', url); });
        else prompt('Copy this link:', url);
      }
    });
  }
  function init() {
    var boxes = document.querySelectorAll('[data-share]'); if (!boxes.length) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    for (var i = 0; i < boxes.length; i++) build(boxes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.gpShareInit = init;
  window.gpShareBuild = build; /* rebuild one box after changing its data-share-url / data-share-text */
})();
