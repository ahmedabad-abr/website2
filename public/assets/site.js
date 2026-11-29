// Small enhancements for the public site: citation tabs + copy button.
(function () {
  var accessed = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  document.querySelectorAll('[data-accessed]').forEach(function (el) { el.textContent = accessed; });

  // Newsletter forms: submit without leaving the page. A human check (Cloudflare Turnstile)
  // loads only when someone starts using a form, and usually stays invisible.
  var tsMeta = document.querySelector('meta[name="abr-turnstile"]');
  var tsKey = tsMeta ? tsMeta.getAttribute('content') : '';
  var tsLoading = null;
  function loadTurnstile() {
    if (!tsKey) return Promise.resolve(null);
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (tsLoading) return tsLoading;
    tsLoading = new Promise(function (resolve) {
      window.__abrTs = function () { resolve(window.turnstile); };
      var s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=__abrTs&render=explicit';
      s.async = true; s.defer = true;
      s.onerror = function () { resolve(null); };
      document.head.appendChild(s);
    });
    return tsLoading;
  }
  document.querySelectorAll('[data-subscribe]').forEach(function (form) {
    var started = 0, widget = null, tokenWait = null, tokenDone = null;
    var js = form.querySelector('input[name="js"]'); if (js) js.value = '1';
    function start() {
      if (started) return;
      started = Date.now();
      loadTurnstile().then(function (ts) {
        var box = form.querySelector('.sub-human');
        if (!ts || !box) return;
        tokenWait = new Promise(function (resolve) { tokenDone = resolve; });
        widget = ts.render(box, { sitekey: tsKey, appearance: 'interaction-only', action: 'subscribe',
          callback: function () { tokenDone && tokenDone(); }, 'error-callback': function () { tokenDone && tokenDone(); } });
      });
    }
    form.addEventListener('focusin', start);
    form.addEventListener('pointerdown', start);
    form.addEventListener('submit', function (e) {
      start();
      var el = form.querySelector('input[name="el"]'); if (el) el.value = String(Date.now() - started);
      if (!window.fetch) return;
      e.preventDefault();
      var msg = form.querySelector('.sub-msg');
      var btn = form.querySelector('button');
      btn.disabled = true;
      var ready = tsKey ? loadTurnstile().then(function () { return tokenWait; }) : Promise.resolve();
      ready.then(function () {
        if (el) el.value = String(Date.now() - started);
        return fetch('/subscribe', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
      })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j.ok) { form.classList.add('done'); msg.textContent = 'Almost done. Check your inbox for a confirmation link.'; }
          else {
            msg.textContent = j.error || 'Something went wrong. Please try again.';
            if (widget !== null && window.turnstile) {
              tokenWait = new Promise(function (resolve) { tokenDone = resolve; });
              try { window.turnstile.reset(widget); } catch (x) {}
            }
          }
        })
        .catch(function () { msg.textContent = 'Network error. Please try again.'; })
        .then(function () { btn.disabled = false; });
    });
  });

  var tabs = document.querySelectorAll('.cite-tab');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var id = tab.getAttribute('data-cite');
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('on', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      document.querySelectorAll('[data-cite-body]').forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-cite-body') === id);
      });
    });
  });

  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function () {
        var t = b.textContent; b.textContent = 'Copied'; setTimeout(function () { b.textContent = t; }, 1800);
      });
    });
  });

  var btn = document.querySelector('[data-copy-cite]');
  if (btn) {
    btn.addEventListener('click', function () {
      var active = document.querySelector('.cite-text.on');
      if (!active) return;
      var text = active.innerText.trim();
      var html = active.querySelector('pre') ? null : active.innerHTML;
      var done = function () {
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy citation'; }, 1800);
      };
      if (navigator.clipboard && window.ClipboardItem && html) {
        navigator.clipboard.write([new ClipboardItem({
          'text/plain': new Blob([text], { type: 'text/plain' }),
          'text/html': new Blob([html], { type: 'text/html' })
        })]).then(done, function () { navigator.clipboard.writeText(text).then(done); });
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(done);
      }
    });
  }
})();
