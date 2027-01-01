/* Works without internet: registers sw.js, saves GuroPrep on this device a few seconds after the page has loaded,
   and shows one small line in every <div data-offline></div>. With "data saver" on, saving waits for a tap. */
(function () {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  var state = '', box = document.querySelectorAll('[data-offline]');
  function draw() {
    var h = '';
    if (navigator.onLine === false) h = state === 'ready' || navigator.serviceWorker.controller
      ? '📴 <b>No internet.</b> You can still use lessons, tests, word games, item analysis, the class record and ARAL reading, and download files. Only the AI and sending feedback need internet.'
      : '📴 <b>No internet.</b> Some parts may not open.';
    else if (state === 'saving') h = '⏳ Saving GuroPrep on this device…';
    else if (state === 'ready') h = '✅ Saved on this device. GuroPrep also opens without internet.';
    else if (state === 'ask') h = '<button type="button" class="linkbtn" style="background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer">⬇ Save GuroPrep for use without internet (about 3 MB)</button>';
    box.forEach(function (b) {
      b.innerHTML = h; b.hidden = !h; b.setAttribute('role', 'status');
      b.style.cssText = 'font-size:.88rem;line-height:1.5;margin:6px 0 10px;' + (navigator.onLine === false ? 'background:#fff3dc;color:#5e3a00;border-radius:10px;padding:8px 12px' : 'opacity:.8');
      var a = b.querySelector('button'); if (a) a.onclick = function () { save(false); };
    });
  }
  function save(onlyRefresh) {
    if (navigator.onLine === false) return;
    navigator.serviceWorker.ready.then(function (reg) {
      var ch = new MessageChannel();
      ch.port1.onmessage = function (e) {
        state = e.data.ready ? 'ready' : e.data.waiting ? 'ask' : ''; draw();
        if (e.data.fresh && window.gpTrack) gpTrack('offline_ready');
      };
      if (state !== 'ready' && !onlyRefresh) { state = 'saving'; draw(); }
      reg.active.postMessage({type: 'save', onlyRefresh: !!onlyRefresh}, [ch.port2]);
    });
  }
  function start() {
    navigator.serviceWorker.register('/sw.js', {updateViaCache: 'none'}).then(function () {
      var c = navigator.connection || {}; setTimeout(function () { save(!!c.saveData || /2g/.test(c.effectiveType || '')); }, 4000);
    }).catch(function () {});
  }
  window.addEventListener('online', function () { draw(); save(true); }); window.addEventListener('offline', draw);
  draw();
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
