/* Stick to the Plan — merch shop: product details, image zoom, cart and ordering.
   Products, shipping and the payment link come from the merch block in content/home.json (Pages CMS).
   There is no server: an order is sent as an e-mail to the band, payment goes via a payment request link. */
(function () {
  var KEY = 'sttp-cart-v1';
  var M = null;          // merch block data
  var cart = load();
  var dlg, cartDlg, zoom, fab;

  var T = {
    en: {
      add: 'Add to cart', size: 'Size', qty: 'Quantity', chooseSize: 'Choose a size first.',
      stock: function (n) { return n <= 0 ? 'Sold out' : n <= 3 ? 'Only ' + n + ' left' : n + ' in stock'; },
      soldout: 'Sold out', added: 'Added to your cart', cart: 'Your cart', empty: 'Your cart is empty.',
      clear: 'Empty cart', remove: 'Remove', subtotal: 'Subtotal', shipping: 'Shipping', total: 'Total',
      how: 'How do you want it?', free: 'free', name: 'Name', email: 'E-mail', street: 'Street and number',
      postcode: 'Postcode', city: 'City', note: 'Note (optional)', order: 'Send order',
      required: 'Please fill in the fields marked with *.', close: 'Close', zoomHint: 'Click the photo to enlarge',
      step2: 'Almost done!', sent1: 'Your e-mail app has opened with your order. Send that e-mail, then pay', sent2: 'via the button below. Put your order number in the description:',
      pay: 'Pay now', nopay: 'We will e-mail you a payment link.', copy: 'Copy order', copied: 'Copied',
      mailFail: 'E-mail app did not open? Copy the order and mail it to', done: 'Done, empty my cart',
      letterOnly: 'only for items that fit through the letterbox', open: 'Open cart', video: 'Video',
      back: 'Back to shopping', items: 'items'
    },
    nl: {
      add: 'In winkelwagen', size: 'Maat', qty: 'Aantal', chooseSize: 'Kies eerst een maat.',
      stock: function (n) { return n <= 0 ? 'Uitverkocht' : n <= 3 ? 'Nog maar ' + n + ' over' : n + ' op voorraad'; },
      soldout: 'Uitverkocht', added: 'Toegevoegd aan je winkelwagen', cart: 'Je winkelwagen', empty: 'Je winkelwagen is leeg.',
      clear: 'Winkelwagen legen', remove: 'Verwijderen', subtotal: 'Subtotaal', shipping: 'Verzending', total: 'Totaal',
      how: 'Hoe wil je het ontvangen?', free: 'gratis', name: 'Naam', email: 'E-mail', street: 'Straat en huisnummer',
      postcode: 'Postcode', city: 'Plaats', note: 'Opmerking (optioneel)', order: 'Bestelling versturen',
      required: 'Vul de velden met een * in.', close: 'Sluiten', zoomHint: 'Klik op de foto om te vergroten',
      step2: 'Bijna klaar!', sent1: 'Je mailprogramma is geopend met je bestelling. Verstuur die mail en betaal daarna', sent2: 'via de knop hieronder. Zet je ordernummer in de omschrijving:',
      pay: 'Nu betalen', nopay: 'We mailen je een betaallink.', copy: 'Bestelling kopiëren', copied: 'Gekopieerd',
      mailFail: 'Opende je mailprogramma niet? Kopieer de bestelling en mail die naar', done: 'Klaar, winkelwagen legen',
      letterOnly: 'alleen voor artikelen die door de brievenbus passen', open: 'Winkelwagen openen', video: 'Video',
      back: 'Verder winkelen', items: 'artikelen'
    }
  };
  function lang() { return document.documentElement.lang === 'nl' ? 'nl' : 'en'; }
  function L() { return T[lang()]; }
  function tx(o, k) { if (!o) return ''; var v = o[k + '_' + lang()]; if (v == null || v === '') v = o[k + '_en']; if (v == null || v === '') v = o[k]; return v == null ? '' : String(v); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[^0-9,.\-]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; }
  function money(n) { return '€ ' + n.toFixed(2).replace('.', ','); }
  function base() { var r = document.getElementById('blocks'); return (r && r.getAttribute('data-base')) || ''; }
  function img(u) { u = String(u || '').trim(); if (/^assets\//.test(u)) return base() + u; return /^(https?:|\/)/.test(u) ? u : ''; }
  function load() { try { var c = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(c) ? c : []; } catch (e) { return []; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} updateFab(); }
  function items() { return (M && M.items || []).filter(function (i) { return i.show !== false; }); }
  function byId(id) { var r = null; items().forEach(function (i) { if (i.id === id) r = i; }); return r; }
  function stockOf(it) { return it.stock === '' || it.stock == null ? 99 : Math.max(0, parseInt(it.stock, 10) || 0); }
  function sizesOf(it) { return (it.sizes || []).map(function (s) { return String(s).trim(); }).filter(Boolean); }

  function ensureUI() {
    if (dlg) return;
    dlg = document.createElement('dialog'); dlg.className = 'shop-dlg'; document.body.appendChild(dlg);
    cartDlg = document.createElement('dialog'); cartDlg.className = 'shop-dlg cart-dlg'; document.body.appendChild(cartDlg);
    zoom = document.createElement('dialog'); zoom.className = 'zoom-dlg'; document.body.appendChild(zoom);
    [dlg, cartDlg, zoom].forEach(function (d) {
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    });
    zoom.addEventListener('click', function () { zoom.close(); });
    fab = document.createElement('button'); fab.type = 'button'; fab.className = 'cart-fab';
    fab.addEventListener('click', openCart);
    document.body.appendChild(fab);
  }
  function updateFab() {
    if (!fab) return;
    var n = cart.reduce(function (a, c) { return a + c.qty; }, 0);
    fab.hidden = !M || n === 0;
    fab.setAttribute('aria-label', L().open + ' (' + n + ')');
    fab.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="10" cy="20" r="1.6" fill="currentColor"/><circle cx="17" cy="20" r="1.6" fill="currentColor"/></svg><span>' + n + '</span>';
  }
  function closeBtn() { return '<button type="button" class="dlg-x" data-close aria-label="' + L().close + '">×</button>'; }
  function wireClose(d) { d.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { d.close(); }); }); }

  // ---------- product ----------
  function openProduct(id) {
    var it = byId(id); if (!it) return;
    var pics = (it.images || []).map(img).filter(Boolean);
    var st = stockOf(it), sizes = sizesOf(it), l = L();
    var yt = String(it.video || '').trim(); var m = yt.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/); if (m) yt = m[1];
    if (!/^[\w-]{11}$/.test(yt)) yt = '';
    dlg.innerHTML = closeBtn() + '<div class="prod">' +
      '<div class="prod-media">' +
        (pics.length ? '<button type="button" class="prod-main" title="' + l.zoomHint + '"><img src="' + esc(pics[0]) + '" alt="' + esc(it.name) + '"></button>' : '<div class="nocover"></div>') +
        (pics.length > 1 ? '<div class="prod-thumbs">' + pics.map(function (p, i) { return '<button type="button" data-i="' + i + '"' + (i ? '' : ' aria-current="true"') + '><img src="' + esc(p) + '" alt=""></button>'; }).join('') + '</div>' : '') +
        (yt ? '<div class="video prod-video" data-yt="' + yt + '" style="background-image:url(https://i.ytimg.com/vi/' + yt + '/hqdefault.jpg)"><button type="button" aria-label="' + l.video + '"><span class="play"><svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="#0A0A0A"/></svg></span></button></div>' : '') +
      '</div>' +
      '<div class="prod-info"><h3>' + esc(it.name) + '</h3><p class="prod-price">' + money(num(it.price)) + '</p>' +
        '<p class="prod-stock' + (st <= 0 ? ' out' : '') + '">' + l.stock(st) + '</p>' +
        (tx(it, 'description') ? '<p class="prod-desc">' + esc(tx(it, 'description')).replace(/\n/g, '<br>') + '</p>' : '') +
        (st > 0 ? '<form class="prod-form">' +
          (sizes.length ? '<fieldset class="sizes"><legend>' + l.size + '</legend>' + sizes.map(function (s) { return '<label><input type="radio" name="size" value="' + esc(s) + '"' + (sizes.length === 1 ? ' checked' : '') + '><span>' + esc(s) + '</span></label>'; }).join('') + '</fieldset>' : '') +
          '<label class="qty">' + l.qty + ' <input type="number" name="qty" min="1" max="' + Math.min(st, 10) + '" value="1" inputmode="numeric"></label>' +
          '<p class="prod-msg" role="status"></p>' +
          '<button type="submit" class="btn btn-y">' + l.add + '</button></form>' : '') +
      '</div></div>';
    wireClose(dlg);
    var main = dlg.querySelector('.prod-main img');
    dlg.querySelectorAll('.prod-thumbs button').forEach(function (b) {
      b.addEventListener('click', function () {
        main.src = pics[+b.getAttribute('data-i')];
        dlg.querySelectorAll('.prod-thumbs button').forEach(function (x) { x.removeAttribute('aria-current'); });
        b.setAttribute('aria-current', 'true');
      });
    });
    var mb = dlg.querySelector('.prod-main');
    if (mb) mb.addEventListener('click', function () { openZoom(main.src, it.name); });
    var v = dlg.querySelector('.prod-video');
    if (v) v.querySelector('button').addEventListener('click', function () {
      v.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + yt + '?autoplay=1&rel=0" title="' + esc(it.name) + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    });
    var f = dlg.querySelector('.prod-form');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var size = sizes.length ? (f.querySelector('input[name=size]:checked') || {}).value : '';
      var msg = f.querySelector('.prod-msg');
      if (sizes.length && !size) { msg.textContent = l.chooseSize; msg.className = 'prod-msg err'; return; }
      var q = Math.max(1, Math.min(Math.min(st, 10), parseInt(f.qty.value, 10) || 1));
      var line = null;
      cart.forEach(function (c) { if (c.id === it.id && c.size === (size || '')) line = c; });
      if (line) line.qty = Math.min(st, line.qty + q); else cart.push({ id: it.id, size: size || '', qty: q });
      save();
      msg.textContent = l.added; msg.className = 'prod-msg ok';
      fab.classList.remove('bump'); void fab.offsetWidth; fab.classList.add('bump');
    });
    dlg.showModal();
  }
  function openZoom(src, alt) {
    zoom.innerHTML = '<img src="' + esc(src) + '" alt="' + esc(alt) + '"><button type="button" class="dlg-x" aria-label="' + L().close + '">×</button>';
    zoom.showModal();
  }

  // ---------- cart ----------
  function lines() {
    return cart.map(function (c) { var it = byId(c.id); return it ? { c: c, it: it, price: num(it.price) } : null; }).filter(Boolean);
  }
  function methods() {
    var ls = lines();
    var letterOk = ls.length && ls.every(function (x) { return !!x.it.letterbox; });
    return (M.shipping || []).filter(function (s) { return !s.letterbox_only || letterOk; });
  }
  var chosen = 0, form = {};
  function openCart() { renderCart(); if (!cartDlg.open) cartDlg.showModal(); }
  function renderCart() {
    var l = L(), ls = lines();
    cart = ls.map(function (x) { return x.c; });
    var ms = methods(); if (chosen >= ms.length) chosen = 0;
    var sub = ls.reduce(function (a, x) { return a + x.price * x.c.qty; }, 0);
    var ship = ms[chosen] ? num(ms[chosen].cost) : 0;
    var html = closeBtn() + '<h3>' + l.cart + '</h3>';
    if (!ls.length) {
      cartDlg.innerHTML = html + '<p>' + l.empty + '</p><button type="button" class="btn btn-k" data-close>' + l.back + '</button>';
      wireClose(cartDlg); updateFab(); return;
    }
    html += '<ul class="cart-lines">' + ls.map(function (x, i) {
      var pic = img((x.it.images || [])[0]);
      var max = Math.min(stockOf(x.it), 10);
      return '<li>' + (pic ? '<img src="' + esc(pic) + '" alt="">' : '<span class="nocover"></span>') +
        '<div class="cl-name"><strong>' + esc(x.it.name) + '</strong>' + (x.c.size ? '<small>' + l.size + ': ' + esc(x.c.size) + '</small>' : '') + '<small>' + money(x.price) + '</small></div>' +
        '<div class="cl-qty"><button type="button" data-dec="' + i + '" aria-label="−">−</button><span>' + x.c.qty + '</span><button type="button" data-inc="' + i + '" aria-label="+"' + (x.c.qty >= max ? ' disabled' : '') + '>+</button></div>' +
        '<div class="cl-sum">' + money(x.price * x.c.qty) + '<button type="button" class="linkish" data-rm="' + i + '">' + l.remove + '</button></div></li>';
    }).join('') + '</ul><button type="button" class="linkish" data-clear>' + l.clear + '</button>';
    html += '<fieldset class="ship"><legend>' + l.how + '</legend>' + ms.map(function (s, i) {
      var c = num(s.cost);
      return '<label><input type="radio" name="ship" value="' + i + '"' + (i === chosen ? ' checked' : '') + '><span>' + esc(tx(s, 'label')) + '</span><b>' + (c ? money(c) : l.free) + '</b></label>';
    }).join('') + '</fieldset>';
    html += '<dl class="sums"><dt>' + l.subtotal + '</dt><dd>' + money(sub) + '</dd><dt>' + l.shipping + '</dt><dd>' + (ship ? money(ship) : l.free) + '</dd><dt class="tot">' + l.total + '</dt><dd class="tot">' + money(sub + ship) + '</dd></dl>';
    var needAddr = ms[chosen] && ms[chosen].address;
    function fld(n, lab, req, type, ac) {
      return '<label class="fld"><span>' + lab + (req ? ' *' : '') + '</span><input name="' + n + '" type="' + (type || 'text') + '"' + (ac ? ' autocomplete="' + ac + '"' : '') + (req ? ' required' : '') + ' value="' + esc(form[n] || '') + '"></label>';
    }
    html += '<form class="order">' + fld('name', l.name, true, 'text', 'name') + fld('email', l.email, true, 'email', 'email') +
      (needAddr ? fld('street', l.street, true, 'text', 'street-address') + '<div class="two">' + fld('postcode', l.postcode, true, 'text', 'postal-code') + fld('city', l.city, true, 'text', 'address-level2') + '</div>' : '') +
      '<label class="fld"><span>' + l.note + '</span><textarea name="note" rows="2">' + esc(form.note || '') + '</textarea></label>' +
      '<p class="prod-msg" role="status"></p><button type="submit" class="btn btn-y">' + l.order + ' · ' + money(sub + ship) + '</button></form>';
    cartDlg.innerHTML = html;
    wireClose(cartDlg);
    cartDlg.querySelectorAll('[data-inc]').forEach(function (b) { b.addEventListener('click', function () { var x = ls[+b.getAttribute('data-inc')]; x.c.qty = Math.min(Math.min(stockOf(x.it), 10), x.c.qty + 1); save(); renderCart(); }); });
    cartDlg.querySelectorAll('[data-dec]').forEach(function (b) { b.addEventListener('click', function () { var x = ls[+b.getAttribute('data-dec')]; x.c.qty -= 1; if (x.c.qty < 1) cart.splice(cart.indexOf(x.c), 1); save(); renderCart(); }); });
    cartDlg.querySelectorAll('[data-rm]').forEach(function (b) { b.addEventListener('click', function () { cart.splice(cart.indexOf(ls[+b.getAttribute('data-rm')].c), 1); save(); renderCart(); }); });
    var cl = cartDlg.querySelector('[data-clear]'); if (cl) cl.addEventListener('click', function () { cart = []; save(); renderCart(); });
    cartDlg.querySelectorAll('input[name=ship]').forEach(function (r) { r.addEventListener('change', function () { keep(); chosen = +r.value; renderCart(); }); });
    var of = cartDlg.querySelector('.order');
    function keep() { if (!of) return; ['name', 'email', 'street', 'postcode', 'city', 'note'].forEach(function (k) { if (of[k]) form[k] = of[k].value; }); }
    of.addEventListener('input', keep);
    of.addEventListener('submit', function (e) {
      e.preventDefault(); keep();
      if (!of.checkValidity()) { var msg = of.querySelector('.prod-msg'); msg.textContent = l.required; msg.className = 'prod-msg err'; of.reportValidity(); return; }
      placeOrder(ls, ms[chosen], sub, ship);
    });
    updateFab();
  }
  function orderNo() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return 'STTP-' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  }
  function placeOrder(ls, method, sub, ship) {
    var l = L(), no = orderNo(), to = String(M.order_email || 'sticktotheplan.management@gmail.com').trim();
    var nl = lang() === 'nl';
    var body = (nl ? 'Bestelling ' : 'Order ') + no + '\n\n' +
      ls.map(function (x) { return x.c.qty + ' × ' + x.it.name + (x.c.size ? ' (' + x.c.size + ')' : '') + ' — ' + money(x.price * x.c.qty); }).join('\n') +
      '\n\n' + l.subtotal + ': ' + money(sub) + '\n' + l.shipping + ' (' + tx(method, 'label') + '): ' + (ship ? money(ship) : l.free) +
      '\n' + l.total + ': ' + money(sub + ship) + '\n\n' + l.name + ': ' + form.name + '\n' + l.email + ': ' + form.email +
      (method && method.address ? '\n' + l.street + ': ' + form.street + '\n' + l.postcode + ' / ' + l.city + ': ' + form.postcode + ' ' + form.city : '') +
      (form.note ? '\n' + l.note.replace(/ \(.*\)/, '') + ': ' + form.note : '') + '\n';
    var subject = (nl ? 'Bestelling ' : 'Order ') + no + ' — ' + money(sub + ship);
    window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    var pay = String(M.payment_url || '').trim();
    if (!/^https:\/\//.test(pay)) pay = '';
    cartDlg.innerHTML = closeBtn() + '<h3>' + l.step2 + '</h3><p>' + l.sent1 + ' <strong>' + money(sub + ship) + '</strong> ' + l.sent2 + '</p>' +
      '<p class="order-no">' + no + '</p>' +
      (pay ? '<p><a class="btn btn-y" href="' + esc(pay) + '" target="_blank" rel="noopener">' + esc(tx(M, 'payment_label') || l.pay) + ' · ' + money(sub + ship) + '</a></p>' : '<p>' + l.nopay + '</p>') +
      (tx(M, 'order_note') ? '<p class="note muted">' + esc(tx(M, 'order_note')) + '</p>' : '') +
      '<p class="note muted">' + l.mailFail + ' ' + esc(to) + '.</p>' +
      '<p class="row"><button type="button" class="btn btn-k" data-copy>' + l.copy + '</button> <button type="button" class="btn btn-k" data-done>' + l.done + '</button></p>';
    wireClose(cartDlg);
    cartDlg.querySelector('[data-copy]').addEventListener('click', function (e) {
      var b = e.currentTarget;
      try { navigator.clipboard.writeText(subject + '\n\n' + body).then(function () { b.textContent = l.copied; }); } catch (err) {}
    });
    cartDlg.querySelector('[data-done]').addEventListener('click', function () { cart = []; form = {}; save(); cartDlg.close(); });
  }

  // ---------- hook into the rendered page ----------
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-product],[data-open-cart]');
    if (!b || !M) return;
    e.preventDefault();
    if (b.hasAttribute('data-open-cart')) openCart(); else openProduct(b.getAttribute('data-product'));
  });
  document.addEventListener('sttp:rendered', function () {
    M = window.STTP_MERCH || null;
    ensureUI();
    updateFab();
    if (cartDlg && cartDlg.open) renderCart();
  });
})();
