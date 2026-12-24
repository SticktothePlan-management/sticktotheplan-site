/* Stick to the Plan — renders the blocks of the landing page from content/home.json.
   The content is edited in Pages CMS (see .pages.yml); this file only turns it into HTML. */
(function () {
  var data = null;
  // ?preview in the address shows hidden blocks too, marked, for checking before switching them on
  var PREVIEW = /[?&]preview\b/.test(location.search);
  var root = document.getElementById('blocks');
  var BASE = (root && root.getAttribute('data-base')) || '';
  var SRC = (root && root.getAttribute('data-src')) || 'content/home.json';
  var NOTE = { en: 'Photos coming soon', nl: 'Foto’s volgen' };
  var PHOTO = { en: 'Photo', nl: 'Foto' };
  var PLAY = { en: 'Play', nl: 'Speel af' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Text in *stars* gets the accent colour.
  function accent(s) { return esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>'); }
  function para(s) { return esc(s).replace(/\n/g, '<br>'); }
  function t(o, key, lang) {
    if (!o) return '';
    var v = o[key + '_' + lang];
    if (v == null || v === '') v = o[key + '_en'];
    return v == null ? '' : v;
  }
  function safeUrl(u) {
    u = String(u || '').trim();
    if (/^assets\//i.test(u)) return BASE + u;
    if (/^(https?:|mailto:|#|\/)/i.test(u)) return u;
    return '';
  }
  function img(u) {
    u = String(u || '').trim();
    if (/^assets\//i.test(u)) return BASE + u;
    return /^(https?:|\/)/i.test(u) ? u : '';
  }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, ''); }
  function cls(b) {
    var c = { yellow: 'c-yellow', cyan: 'c-cyan', blue: 'c-blue', dark: 'c-dark' }[b.color] || 'c-dark';
    var s = { yellow: 's-yellow', cyan: 's-cyan', blue: 's-blue', none: 's-none' }[b.shadow] || 's-yellow';
    return 'blk ' + c + ' ' + s;
  }
  function head(b, lang) {
    var h = t(b, 'title', lang);
    return h ? '<h2>' + accent(h) + '</h2>' : '';
  }

  var R = {
    hero: function (b, lang, id) {
      var btns = (b.buttons || []).map(function (x) {
        var u = safeUrl(x.url); if (!u) return '';
        return '<a class="btn ' + (x.style === 'black' ? 'btn-k' : 'btn-y') + '" href="' + esc(u) + '">' + esc(t(x, 'label', lang)) + '</a>';
      }).join('');
      var chips = (b.socials || []).filter(function (x) { return x.show !== false && safeUrl(x.url); }).map(function (x) {
        return '<a href="' + esc(safeUrl(x.url)) + '">' + esc(x.name) + '</a>';
      }).join('');
      return '<section class="hero" id="' + id + '"><div class="inner">' +
        '<h1 style="margin:0"><img class="biglogo" src="' + BASE + 'assets/img/logo.png" alt="Stick to the Plan" width="1179" height="408"></h1>' +
        (t(b, 'tagline', lang) ? '<p class="tagline">' + esc(t(b, 'tagline', lang)) + '</p>' : '') +
        (t(b, 'intro', lang) ? '<p class="intro">' + para(t(b, 'intro', lang)) + '</p>' : '') +
        (btns ? '<div class="ctas">' + btns + '</div>' : '') +
        (chips ? '<div class="chips">' + chips + '</div>' : '') +
        '</div></section>';
    },
    quotes: function (b, lang, id) {
      var q = (b.items || []).map(function (x) {
        return '<figure><blockquote>' + esc(t(x, 'quote', lang)) + '</blockquote><figcaption>' + esc(t(x, 'source', lang)) + '</figcaption></figure>';
      }).join('');
      var note = b['note_' + lang];
      return '<section class="' + cls(b) + ' press" id="' + id + '">' +
        '<p class="kicker">' + accent(t(b, 'title', lang)) + '</p><div class="quotes">' + q + '</div>' +
        (note ? '<p class="note">' + esc(note) + '</p>' : '') + '</section>';
    },
    music: function (b, lang, id) {
      var c = (b.items || []).map(function (x) {
        var u = safeUrl(x.url), im = img(x.cover);
        var inner = (im ? '<img src="' + esc(im) + '" alt="' + esc(x.title) + ' cover" width="500" height="500" loading="lazy">' : '<div class="nocover"></div>') +
          '<span>' + esc(x.title) + '<small>' + esc(x.year) + '</small></span>';
        return u ? '<a class="cover" href="' + esc(u) + '">' + inner + '</a>' : '<div class="cover">' + inner + '</div>';
      }).join('');
      return '<section class="' + cls(b) + ' music" id="' + id + '">' + head(b, lang) + '<div class="covers">' + c + '</div></section>';
    },
    videos: function (b, lang, id) {
      // liggende video's bovenaan, staande (Shorts) in een rij eronder
      var isTall = function (x) { return x.vertical === true || /shorts\//.test(String(x.youtube || '')); };
      var one = function (x) {
        var yt = String(x.youtube || '').trim(), tall = isTall(x);
        var m = yt.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/); if (m) yt = m[1];
        if (!/^[\w-]{11}$/.test(yt)) return '';
        var cap = t(x, 'caption', lang);
        return '<div class="vid' + (tall ? ' tall' : '') + '"><div class="video" data-yt="' + yt + '" style="background-image:url(https://i.ytimg.com/vi/' + yt + '/hqdefault.jpg)">' +
          '<button type="button" aria-label="' + esc(PLAY[lang] + ' ' + (x.title || 'video')) + '"><span class="play"><svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="#0A0A0A"/></svg></span></button></div>' +
          ((x.title || cap) ? '<p class="caption">' + (x.title ? '<strong>' + esc(x.title) + '</strong>' : '') + (x.title && cap ? ' — ' : '') + esc(cap) + '</p>' : '') + '</div>';
      };
      var items = b.items || [];
      var wide = items.filter(function (x) { return !isTall(x); }), tall = items.filter(isTall);
      var grid = '';
      if (wide.length) grid += '<div class="videos' + (wide.length > 1 ? ' multi' : '') + '">' + wide.map(one).join('') + '</div>';
      if (tall.length) grid += '<div class="videos tall' + (tall.length > 1 ? ' multi' : '') + (wide.length ? ' after' : '') + '">' + tall.map(one).join('') + '</div>';
      var note = t(b, 'note', lang), more = safeUrl(b.more_url), moreTxt = t(b, 'more', lang);
      return '<section class="' + cls(b) + ' watch" id="' + id + '">' + head(b, lang) + grid +
        (more && moreTxt ? '<p class="more"><a class="btn btn-k" href="' + esc(more) + '" target="_blank" rel="noopener">' + esc(moreTxt) + '</a></p>' : '') +
        (note ? '<p class="note muted">' + esc(note) + '</p>' : '') + '</section>';
    },
    gigs: function (b, lang, id) {
      var cards = (b.items || []).map(function (x) {
        var ph = (x.photos || []).map(img).filter(Boolean);
        var place = t(x, 'place', lang);
        var flip = ph.length ? ph.map(function (p, i) {
          return '<img src="' + esc(p) + '" alt="' + esc('Stick to the Plan live, ' + x.venue + ', ' + PHOTO[lang].toLowerCase() + ' ' + (i + 1)) + '" width="640" height="800"' + (i ? ' loading="lazy"' : '') + '>';
        }).join('') + (ph.length > 1 ? '<div class="dots">' + ph.map(function (p, i) { return '<button type="button" aria-label="' + PHOTO[lang] + ' ' + (i + 1) + '"></button>'; }).join('') + '</div>' : '')
          : '<div class="empty">' + NOTE[lang] + '</div>';
        return '<article class="card"><div class="flip">' + flip + '</div><div class="meta"><span class="d">' + esc(x.date) + '</span><span class="v">' + esc(x.venue) + '</span>' +
          (place ? '<span class="c">' + esc(place) + '</span>' : '') + '</div></article>';
      }).join('');
      var hint = t(b, 'hint', lang);
      return '<section class="' + cls(b) + ' gigs" id="' + id + '">' + head(b, lang) + (hint ? '<p class="hint">' + esc(hint) + '</p>' : '') + '<div class="cards">' + cards + '</div></section>';
    },
    merch: function (b, lang, id) {
      window.STTP_MERCH = b;
      var SOLD = { en: 'Sold out', nl: 'Uitverkocht' }, CART = { en: 'View cart', nl: 'Bekijk winkelwagen' };
      var items = (b.items || []).filter(function (x) { return x.show !== false && x.id; }).map(function (x) {
        var im = img((x.images || [])[0]);
        var price = parseFloat(String(x.price || '').replace(',', '.'));
        var st = x.stock === '' || x.stock == null ? 99 : parseInt(x.stock, 10) || 0;
        return '<button type="button" class="cover merch-item" data-product="' + esc(x.id) + '">' +
          (im ? '<img src="' + esc(im) + '" alt="' + esc(x.name) + '" width="800" height="800" loading="lazy">' : '<div class="nocover"></div>') +
          (st <= 0 ? '<em class="badge">' + SOLD[lang] + '</em>' : '') +
          '<span>' + esc(x.name) + '<small>' + (isNaN(price) ? '' : '€ ' + price.toFixed(2).replace('.', ',')) + '</small></span></button>';
      }).join('');
      var shop = safeUrl(b.shop_url);
      return '<section class="' + cls(b) + ' merch" id="' + id + '">' + head(b, lang) +
        (t(b, 'text', lang) ? '<p class="lead">' + para(t(b, 'text', lang)) + '</p>' : '') +
        (items ? '<div class="covers">' + items + '</div>' : '') +
        '<p class="merch-actions"><button type="button" class="btn btn-k" data-open-cart>' + CART[lang] + '</button>' +
        (shop ? ' <a class="btn btn-k" href="' + esc(shop) + '">' + esc(t(b, 'shop', lang)) + '</a>' : '') + '</p></section>';
    },
    text: function (b, lang, id) {
      var im = img(b.image), u = safeUrl(b.button_url);
      return '<section class="' + cls(b) + ' textblk' + (im ? ' withimg' : '') + '" id="' + id + '"><div class="tx">' + head(b, lang) +
        (t(b, 'body', lang) ? '<p class="lead">' + para(t(b, 'body', lang)) + '</p>' : '') +
        (u && t(b, 'button', lang) ? '<p><a class="btn btn-k" href="' + esc(u) + '">' + esc(t(b, 'button', lang)) + '</a></p>' : '') + '</div>' +
        (im ? '<img src="' + esc(im) + '" alt="" loading="lazy">' : '') + '</section>';
    },
    pagehead: function (b, lang, id) {
      return '<div class="epk-head" id="' + id + '">' +
        (t(b, 'eyebrow', lang) ? '<p class="eyebrow">' + esc(t(b, 'eyebrow', lang)) + '</p>' : '') +
        '<h1>' + accent(t(b, 'title', lang)) + '</h1>' +
        (t(b, 'intro', lang) ? '<p class="intro" style="margin-top:12px">' + para(t(b, 'intro', lang)) + '</p>' : '') + '</div>';
    },
    about: function (b, lang, id) {
      var boxes = (b.boxes || []).map(function (x) {
        return '<div class="box"><h3>' + esc(t(x, 'title', lang)) + '</h3><p>' + esc(t(x, 'text', lang)) + '</p></div>';
      }).join('');
      var cols = (b.columns || []).map(function (x) {
        var links = (x.links || []).map(function (l) {
          var u = safeUrl(l.url); return u ? '<a href="' + esc(u) + '">' + esc(t(l, 'label', lang)) + '</a>' : '';
        }).filter(Boolean).join('<br>');
        var txt = t(x, 'text', lang);
        return '<div><h3>' + esc(t(x, 'title', lang)) + '</h3><p>' + links + (links && txt ? '<br>' : '') + para(txt) + '</p></div>';
      }).join('');
      return '<section class="' + cls(b) + ' about" id="' + id + '">' + head(b, lang) + '<div class="cols"><div class="main">' +
        (t(b, 'lead', lang) ? '<p class="lead">' + para(t(b, 'lead', lang)) + '</p>' : '') +
        (t(b, 'text', lang) ? '<p class="sublead">' + para(t(b, 'text', lang)) + '</p>' : '') + '</div>' +
        (boxes ? '<div class="side">' + boxes + '</div>' : '') + '</div>' + (cols ? '<div class="grid3">' + cols + '</div>' : '') + '</section>';
    },
    rider: function (b, lang, id) {
      var r = data.rider; if (!r) return '';
      var pdf = safeUrl(r.pdf_url), plot = img(r.stage_image);
      var rows = (r.channels || []).map(function (c) {
        return '<tr><td>' + esc(c.ch) + '</td><td>' + esc(t(c, 'source', lang)) + '</td><td>' + esc(t(c, 'conn', lang)) + '</td></tr>';
      }).join('');
      return '<section class="' + cls(b) + '" id="' + id + '">' +
        '<div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:24px"><h2 style="margin:0">' + accent(t(r, 'title', lang)) + '</h2>' +
        (pdf ? '<a class="btn btn-y" href="' + esc(pdf) + '">' + esc(t(r, 'pdf', lang)) + '</a>' : '') + '</div>' +
        '<div class="cols"><figure class="main" style="margin:0"><h3 class="sub">' + esc(t(r, 'stage_title', lang)) + '</h3>' +
        (plot ? '<img class="plot" src="' + esc(plot) + '" width="1250" height="796" alt="' + esc(t(r, 'stage_alt', lang)) + '">' : '') +
        '<figcaption class="notes">' + esc(t(r, 'caption', lang)) + '</figcaption></figure>' +
        '<div class="side"><h3 class="sub">' + esc(t(r, 'inputs_title', lang)) + '</h3><div style="overflow-x:auto"><table><thead><tr><th>Ch</th><th>' + esc(t(r, 'col_source', lang)) + '</th><th>' + esc(t(r, 'col_conn', lang)) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="notes">' + esc(t(r, 'notes', lang)) + '</p></div></div></section>';
    },
    shows: function (b, lang, id) {
      var artist = String(b.artist || '').trim();
      var page = safeUrl(b.page_url);
      var dark = (b.color || 'dark') === 'dark';
      var widget = artist ? '<div class="bit-wrap"><a class="bit-widget-initializer"' +
        ' data-artist-name="' + esc(artist) + '"' +
        ' data-language="' + lang + '"' +
        ' data-font="Inter"' +
        ' data-text-color="' + (dark ? '#F2F2F2' : '#0A0A0A') + '"' +
        ' data-link-color="' + (dark ? '#FFE600' : '#0A0A0A') + '"' +
        ' data-link-text-color="' + (dark ? '#0A0A0A' : '#FFE600') + '"' +
        ' data-separator-color="' + (dark ? 'rgba(242,242,242,0.25)' : 'rgba(10,10,10,0.25)') + '"' +
        ' data-background-color="rgba(0,0,0,0)"' +
        ' data-popup-background-color="#FFFFFF"' +
        ' data-display-local-dates="false"' +
        ' data-display-past-dates="' + (b.past ? 'true' : 'false') + '"' +
        ' data-display-play-my-city="false"' +
        ' data-display-limit="' + (parseInt(b.limit, 10) || 10) + '"' +
        ' data-auto-style="false"' +
        '></a></div>' : '';
      var empty = t(b, 'empty', lang);
      return '<section class="' + cls(b) + ' shows" id="' + id + '">' + head(b, lang) +
        (t(b, 'text', lang) ? '<p class="lead">' + para(t(b, 'text', lang)) + '</p>' : '') +
        widget + (empty ? '<p class="note muted bit-empty">' + esc(empty) + '</p>' : '') +
        (page ? '<p><a class="btn btn-k" href="' + esc(page) + '">' + esc(t(b, 'button', lang) || 'Bandsintown') + '</a></p>' : '') +
        '</section>';
    },
    newsletter: function (b, lang, id) {
      var L2 = lang === 'nl'
        ? { email: 'E-mailadres', name: 'Voornaam (optioneel)', unsub: 'Uitschrijven?', unsubBtn: 'Stuur uitschrijflink', back: 'Toch inschrijven', consent: 'Ik wil de nieuwsbrief ontvangen.' }
        : { email: 'E-mail address', name: 'First name (optional)', unsub: 'Unsubscribe?', unsubBtn: 'Send unsubscribe link', back: 'Sign up instead', consent: 'I want to receive the newsletter.' };
      return '<section class="' + cls(b) + ' newsletter" id="' + id + '">' + head(b, lang) +
        (t(b, 'text', lang) ? '<p class="lead">' + para(t(b, 'text', lang)) + '</p>' : '') +
        '<form class="nl-form" data-endpoint="' + esc(String(b.endpoint || '').trim()) + '" data-mode="subscribe" novalidate>' +
          '<div class="nl-row"><label class="nl-fld"><span>' + L2.email + ' *</span><input type="email" name="email" required autocomplete="email"></label>' +
          '<label class="nl-fld nl-name"><span>' + L2.name + '</span><input type="text" name="name" autocomplete="given-name" maxlength="80"></label></div>' +
          '<label class="nl-hp" aria-hidden="true">Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label>' +
          '<label class="nl-consent"><input type="checkbox" name="consent" required> <span>' + esc(t(b, 'consent', lang) || L2.consent) + '</span></label>' +
          '<p class="nl-msg" role="status"></p>' +
          '<p class="nl-actions"><button type="submit" class="btn btn-y nl-sub">' + esc(t(b, 'button', lang) || 'OK') + '</button>' +
          '<button type="submit" class="btn btn-k nl-unsub">' + L2.unsubBtn + '</button>' +
          '<button type="button" class="linkish nl-toggle" data-a="' + esc(L2.unsub) + '" data-b="' + esc(L2.back) + '">' + L2.unsub + '</button></p>' +
          (t(b, 'privacy', lang) ? '<p class="note muted nl-privacy">' + esc(t(b, 'privacy', lang)) + '</p>' : '') +
        '</form><template class="nl-texts">' + JSON.stringify({ ok: t(b, 'ok', lang), already: t(b, 'already', lang), unsub: t(b, 'unsub_ok', lang), err: t(b, 'error', lang), bad: lang === 'nl' ? 'Vul een geldig e-mailadres in en vink het vakje aan.' : 'Enter a valid e-mail address and tick the box.', bad2: lang === 'nl' ? 'Vul een geldig e-mailadres in.' : 'Enter a valid e-mail address.', off: lang === 'nl' ? 'Inschrijven kan binnenkort.' : 'Sign-up opens soon.' }).replace(/</g, '\\u003c') + '</template></section>';
    },
    newsarchive: function (b, lang, id) {
      return '<section class="' + cls(b) + ' newsarchive" id="' + id + '">' + head(b, lang) +
        (t(b, 'text', lang) ? '<p class="lead">' + para(t(b, 'text', lang)) + '</p>' : '') +
        '<ul class="na-list" data-endpoint="' + esc(String(b.endpoint || '').trim()) + '" data-limit="' + (parseInt(b.limit, 10) || 12) + '" data-empty="' + esc(t(b, 'empty', lang)) + '" data-lang="' + lang + '"></ul></section>';
    },
    contact: function (b, lang, id) {
      var mail = String(b.email || '').trim();
      return '<section class="' + cls(b) + ' contact" id="' + id + '"><div>' + head(b, lang) +
        (t(b, 'text', lang) ? '<p>' + esc(t(b, 'text', lang)) + '</p>' : '') + '</div>' +
        (/^[^@\s]+@[^@\s]+$/.test(mail) ? '<a class="mail" href="mailto:' + esc(mail) + '">' + esc(t(b, 'button', lang) || mail) + '</a>' : '') + '</section>';
    }
  };

  function render(lang) {
    if (!data) return;
    window.STTP_MERCH = null;
    var main = document.getElementById('blocks');
    var menu = document.getElementById('menu');
    var used = {};
    var html = '', nav = '';
    (data.blocks || []).forEach(function (b, i) {
      var type = b.type || b._block;
      if (!R[type] || (b.show === false && !PREVIEW)) return;
      var id = slug(b.id) || (type + '-' + (i + 1));
      while (used[id]) id += '-x';
      used[id] = 1;
      var out = R[type](b, lang, id);
      if (b.show === false) out = '<div class="pv-hidden" data-pv="' + (lang === 'nl' ? 'Verborgen blok · alleen zichtbaar in voorvertoning' : 'Hidden block · preview only') + '">' + out + '</div>';
      html += out;
      if (b.in_menu) nav += '<a href="#' + id + '"' + (b.highlight ? ' class="hl"' : '') + '>' + esc(t(b, 'menu', lang) || id) + '</a>';
    });
    if (PREVIEW) html = '<div class="pv-bar">' + (lang === 'nl' ? 'Voorvertoning: verborgen blokken staan erbij (gestippeld). Bezoekers zien die niet.' : 'Preview: hidden blocks are shown (dashed). Visitors do not see them.') + '</div>' + html;
    main.innerHTML = html;
    if (menu) menu.innerHTML = nav;
    if (main.querySelector('.bit-widget-initializer')) {
      var old = document.getElementById('bit-js'); if (old) old.parentNode.removeChild(old);
      var sc = document.createElement('script');
      sc.id = 'bit-js'; sc.charset = 'utf-8'; sc.async = true;
      sc.src = 'https://widgetv3.bandsintown.com/main.min.js';
      document.body.appendChild(sc);
    }
    document.dispatchEvent(new CustomEvent('sttp:rendered'));
  }

  window.STTP_render = render;
  function load(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  // Gedeelde blokken (content/shared.json): op elke pagina dezelfde inhoud; per pagina alleen zichtbaar/menu.
  var PER_PAGE = ['show', 'in_menu', 'highlight', 'menu_en', 'menu_nl'];
  function withShared(d) {
    var refs = (d.blocks || []).some(function (b) { return (b.type || b._block) === 'shared'; });
    if (!refs) return d;
    return load(BASE + 'content/shared.json').then(function (s) {
      var lib = {};
      (s.blocks || []).forEach(function (b) { if (b && b.id) lib[b.id] = b; });
      d.blocks = d.blocks.map(function (b) {
        if ((b.type || b._block) !== 'shared') return b;
        var src = lib[b.ref]; if (!src) return null;
        var out = JSON.parse(JSON.stringify(src));
        PER_PAGE.forEach(function (k) { if (b[k] !== undefined) out[k] = b[k]; });
        return out;
      }).filter(Boolean);
      return d;
    });
  }
  load(SRC)
    .then(withShared)
    .then(function (d) {
      var needs = (d.blocks || []).some(function (b) { return (b.type || b._block) === 'rider' && b.show !== false; });
      if (needs && !d.rider) return load(BASE + 'content/rider.json').then(function (r) { d.rider = r.rider; return d; });
      return d;
    })
    .then(function (d) {
      data = d;
      render(document.documentElement.lang === 'nl' ? 'nl' : 'en');
      if (location.hash && window.STTP_scrollTo) window.STTP_scrollTo(location.hash.slice(1), true);
    })
    .catch(function () {
      var m = document.getElementById('blocks');
      if (m) m.innerHTML = '<section class="blk c-dark s-yellow"><h2>Stick to the Plan</h2><p class="lead"><a href="mailto:sticktotheplan.management@gmail.com">sticktotheplan.management@gmail.com</a></p></section>';
    });
})();
