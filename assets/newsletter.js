/* Stick to the Plan — newsletter sign-up/unsubscribe form and archive list.
   Talks to the Google Apps Script web app set in Pages CMS (field "Webapp-adres"). */
(function () {
  function lang() { return document.documentElement.lang === 'nl' ? 'nl' : 'en'; }
  function texts(form) {
    try { return JSON.parse(form.parentNode.querySelector('.nl-texts').innerHTML); } catch (e) { return {}; }
  }
  function okEmail(v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); }

  document.addEventListener('click', function (e) {
    var tg = e.target.closest && e.target.closest('.nl-toggle');
    if (!tg) return;
    var f = tg.closest('.nl-form');
    var un = f.getAttribute('data-mode') !== 'unsubscribe';
    f.setAttribute('data-mode', un ? 'unsubscribe' : 'subscribe');
    tg.textContent = tg.getAttribute(un ? 'data-b' : 'data-a');
    f.querySelector('.nl-msg').textContent = '';
  });

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f.classList || !f.classList.contains('nl-form')) return;
    e.preventDefault();
    var T = texts(f), msg = f.querySelector('.nl-msg');
    var mode = f.getAttribute('data-mode');
    var url = f.getAttribute('data-endpoint');
    var email = f.elements['email'].value.trim();
    msg.className = 'nl-msg';
    if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(url)) { msg.textContent = T.off; return; }
    if (mode === 'subscribe' && (!okEmail(email) || !f.elements['consent'].checked)) { msg.textContent = T.bad; msg.className = 'nl-msg err'; return; }
    if (mode === 'unsubscribe' && !okEmail(email)) { msg.textContent = T.bad2; msg.className = 'nl-msg err'; return; }
    var body = new URLSearchParams({ action: mode, email: email, name: f.elements['name'].value.trim(), lang: lang(), website: f.elements['website'].value });
    var btns = f.querySelectorAll('button[type=submit]');
    btns.forEach(function (b) { b.disabled = true; });
    msg.textContent = '…';
    fetch(url, { method: 'POST', body: body })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) throw new Error((d && d.error) || 'x');
        msg.textContent = mode === 'unsubscribe' ? T.unsub : (d.state === 'already' ? T.already : T.ok);
        msg.className = 'nl-msg ok';
        f.reset();
      })
      .catch(function () { msg.textContent = T.err; msg.className = 'nl-msg err'; })
      .then(function () { btns.forEach(function (b) { b.disabled = false; }); });
  });

  function loadArchive(ul) {
    if (ul.getAttribute('data-loaded')) return;
    ul.setAttribute('data-loaded', '1');
    var url = ul.getAttribute('data-endpoint');
    var empty = ul.getAttribute('data-empty');
    if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(url)) { ul.innerHTML = empty ? '<li class="na-empty">' + empty + '</li>' : ''; return; }
    var months = ul.getAttribute('data-lang') === 'nl'
      ? ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + 'action=archive&limit=' + ul.getAttribute('data-limit'))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var items = (d && d.items) || [];
        if (!items.length) { ul.innerHTML = empty ? '<li class="na-empty">' + empty + '</li>' : ''; return; }
        ul.innerHTML = items.map(function (it) {
          var p = String(it.date || '').split('-');
          var date = p.length === 3 ? (+p[2]) + ' ' + months[(+p[1]) - 1] + ' ' + p[0] : '';
          var safe = /^https:\/\/script\.google(usercontent)?\.com\//.test(it.url) ? it.url : '#';
          var subj = String(it.subject || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
          return '<li><a href="' + safe + '" target="_blank" rel="noopener"><span class="na-date">' + (it.nr ? '<b class="na-nr">#' + (+it.nr) + '</b> ' : '') + date + '</span><span class="na-subj">' + subj + '</span><span class="na-go" aria-hidden="true">→</span></a></li>';
        }).join('');
      })
      .catch(function () { ul.innerHTML = empty ? '<li class="na-empty">' + empty + '</li>' : ''; });
  }
  document.addEventListener('sttp:rendered', function () {
    document.querySelectorAll('.na-list').forEach(loadArchive);
  });
})();
