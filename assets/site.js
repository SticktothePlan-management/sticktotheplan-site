(function () {
  var T = window.STTP_TEXT || {};
  var KEY = 'sttp-lang';

  function store(get, val) {
    try { if (get) return localStorage.getItem(KEY); localStorage.setItem(KEY, val); } catch (e) { return null; }
  }

  function pickLang() {
    var saved = store(true);
    if (saved === 'en' || saved === 'nl') return saved;
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
    return /^nl/i.test(nav) ? 'nl' : 'en';
  }

  function setLang(lang) {
    var dict = T[lang] || T.en || {};
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = dict[el.getAttribute('data-i18n')];
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      var v = dict[el.getAttribute('data-i18n-alt')];
      if (v != null) el.setAttribute('alt', v);
    });
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });
    if (window.STTP_render) window.STTP_render(lang);
  }

  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-lang');
      store(false, l);
      setLang(l);
    });
  });
  setLang(pickLang());

  // Menu (mobile)
  var burger = document.querySelector('.burger');
  var menu = document.querySelector('.menu');
  function closeMenu() {
    if (!menu || !burger) return;
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = !menu.classList.contains('open');
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
    });
  }

  // Smooth scroll with ease-in-out
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function scrollToId(id) {
    var sc = document.scrollingElement || document.documentElement;
    var el = document.getElementById(id);
    if (!el) return;
    var header = document.querySelector('.top');
    var offset = header ? header.offsetHeight + 12 : 0;
    var to = id === 'top' ? 0 : Math.max(0, el.getBoundingClientRect().top + sc.scrollTop - offset);
    var from = sc.scrollTop;
    if (reduce && reduce.matches) { sc.scrollTop = to; return; }
    var d = Math.min(1400, Math.max(500, Math.abs(to - from) * 0.6));
    var t0 = performance.now();
    function step(now) {
      var p = Math.min(1, (now - t0) / d);
      sc.scrollTop = from + (to - from) * ease(p);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  window.STTP_scrollTo = function (id, instant) {
    if (instant) {
      var el = document.getElementById(id), header = document.querySelector('.top');
      if (el) window.scrollTo(0, id === 'top' ? 0 : el.getBoundingClientRect().top + window.pageYOffset - (header ? header.offsetHeight + 12 : 0));
      return;
    }
    scrollToId(id);
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id || !document.getElementById(id)) return;
    e.preventDefault();
    closeMenu();
    scrollToId(id);
    if (history.replaceState) history.replaceState(null, '', id === 'top' ? location.pathname : '#' + id);
  });


  // Endless carousel with arrows (covers, gigs, merch): centred on mobile, left-aligned on desktop
  var mqMob = window.matchMedia ? window.matchMedia('(max-width:760px)') : null;
  var ARROW = { prev: { en: 'Previous', nl: 'Vorige' }, next: { en: 'Next', nl: 'Volgende' } };
  function isMob() { return !!(mqMob && mqMob.matches); }
  function loopCarousel(el) {
    if (el.getAttribute('data-loop')) return;
    var items = Array.prototype.slice.call(el.children);
    if (items.length < 2) return;
    el.classList.add('loop');
    // Only loop when not everything fits on screen
    if (el.scrollWidth <= el.clientWidth + 4) { el.classList.remove('loop'); return; }
    el.setAttribute('data-loop', '1');
    function clones() {
      var f = document.createDocumentFragment();
      items.forEach(function (it) {
        var c = it.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.setAttribute('tabindex', '-1');
        c.querySelectorAll('a,button').forEach(function (x) { x.setAttribute('tabindex', '-1'); });
        c.querySelectorAll('img').forEach(function (i) { i.removeAttribute('loading'); });
        f.appendChild(c);
      });
      return f;
    }
    el.insertBefore(clones(), el.firstChild);
    el.appendChild(clones());
    function centre(node) { return node.offsetLeft - (el.clientWidth - node.offsetWidth) / 2; }
    function setW() { return items[0].offsetLeft - el.children[0].offsetLeft; }
    function startOf(node) { return isMob() ? centre(node) : node.offsetLeft - el.children[0].offsetLeft; }
    function home() { el.scrollLeft = startOf(items[0]); }
    home();
    requestAnimationFrame(home);
    var timer;
    el.addEventListener('scroll', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var w = setW(), start = startOf(items[0]), x = el.scrollLeft;
        if (x < start - 2) el.scrollLeft = x + w;
        else if (x >= start + w - 2) el.scrollLeft = x - w;
      }, 140);
    }, { passive: true });
    // Arrows
    var lang = document.documentElement.lang === 'nl' ? 'nl' : 'en';
    var wrap = document.createElement('div');
    wrap.className = 'car';
    el.parentNode.insertBefore(wrap, el);
    wrap.appendChild(el);
    ['prev', 'next'].forEach(function (dir) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'car-btn car-' + dir;
      btn.setAttribute('aria-label', ARROW[dir][lang]);
      btn.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (dir === 'prev' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"/></svg>';
      btn.addEventListener('click', function () {
        var step = items[1].offsetLeft - items[0].offsetLeft;
        el.scrollBy({ left: dir === 'prev' ? -step : step, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
      wrap.appendChild(btn);
    });
  }
  // Rebuild after a real width change (not when a phone's address bar shows or hides)
  var lastW = window.innerWidth, rz;
  window.addEventListener('resize', function () {
    clearTimeout(rz);
    rz = setTimeout(function () {
      if (Math.abs(window.innerWidth - lastW) < 40) return;
      lastW = window.innerWidth;
      if (window.STTP_render) window.STTP_render(document.documentElement.lang === 'nl' ? 'nl' : 'en');
    }, 300);
  });

  var coarse = window.matchMedia ? window.matchMedia('(pointer: coarse)') : null;
  function bind() {
    document.querySelectorAll('.music .covers, .merch .covers, .gigs .cards').forEach(loopCarousel);
  // Gig photo flip (mouse move or finger slide)
  document.querySelectorAll('.flip:not([data-b])').forEach(function (box) {
    box.setAttribute('data-b', '1');
    var imgs = box.querySelectorAll('img');
    var dots = box.querySelectorAll('.dots button');
    if (!imgs.length) return;
    var cur = 0;
    function show(i) {
      if (i === cur && imgs[i].classList.contains('on')) return;
      cur = i;
      imgs.forEach(function (im, k) { im.classList.toggle('on', k === i); });
      dots.forEach(function (d, k) { d.setAttribute('aria-current', String(k === i)); });
    }
    // Touch: tap for the next photo, so swiping still scrolls the carousel
    box.addEventListener('click', function (e) {
      if (e.target.closest('.dots')) return;
      if (coarse && coarse.matches) show((cur + 1) % imgs.length);
    });
    box.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = box.getBoundingClientRect();
      var k = Math.floor((e.clientX - r.left) / r.width * imgs.length);
      show(Math.max(0, Math.min(imgs.length - 1, k)));
    });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
    show(0);
  });

  // YouTube: load player only after a click (youtube-nocookie)
  document.querySelectorAll('.video[data-yt]:not([data-b])').forEach(function (v) {
    v.setAttribute('data-b', '1');
    var id = v.getAttribute('data-yt');
    var btn = v.querySelector('button');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      f.title = btn.getAttribute('aria-label') || 'YouTube video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      v.innerHTML = '';
      v.appendChild(f);
    });
  });
  }
  bind();
  document.addEventListener('sttp:rendered', bind);
})();
