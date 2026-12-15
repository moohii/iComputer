/* ============================================================
   Qahwa Bab El Bahr — Modern Heritage QR Menu
   Hero carousel + gallery lightbox · home <-> slides (click or swipe) · FR/AR/EN · cart (copy or WhatsApp)
   ============================================================ */
(function () {
  'use strict';

  var SITE = window.SITE_DATA || {};
  var STORAGE_KEY = 'qr_lang_' + (SITE.slug || 'site');
  var html = document.documentElement;
  var langButtons = Array.prototype.slice.call(document.querySelectorAll('[data-lang-btn]'));
  var currentLang = 'fr';
  var cart = {}; /* key(nameFr) -> {nameFr, nameAr, price, qty} */
  var DEMO_WHATSAPP_LINK = 'https://wa.me/rai.med.elamine'; /* cafes-sites/assets/promo-bar.js */

  var CATEGORY_ORDER = ['hot','cold','gallery'];

  /* ---------- Open-now status (Fri 16:00-21:30, other days 11:00-21:30) ---------- */
  function toMin(v) {
    if (!v || v.indexOf(':') === -1) return null;
    var p = v.split(':'), h = parseInt(p[0], 10), m = parseInt(p[1], 10);
    return (isNaN(h) || isNaN(m)) ? null : h * 60 + m;
  }
  function isOpenNow() {
    var close = toMin(SITE.closes || '21:30');
    if (close === null) return null;
    var date = new Date();
    var open = toMin(date.getDay() === 5 ? (SITE.fridayOpens || SITE.opens) : SITE.opens);
    if (open === null) return null;
    var n = date.getHours() * 60 + date.getMinutes();
    return n >= open && n < close;
  }

  /* ---------- Demo announcement ticker (top marquee, FR/AR/EN) ---------- */
  function buildDemoTicker(lang) {
    var ticker = document.getElementById('demoTicker');
    var track = document.getElementById('demoTickerTrack');
    var app = document.querySelector('.m-app');
    if (!ticker || !track) return;

    var messages = {
      fr: 'Site démo — envie d\'un site professionnel pour votre café ? Contactez-moi sur WhatsApp',
      ar: 'موقع تجريبي — تريد موقعاً احترافياً لمقهاك؟ تواصل معي عبر واتساب',
      en: 'Demo site — want a professional website for your café? Message me on WhatsApp'
    };
    var waMessages = {
      fr: 'Bonjour, j\'ai vu la bibliothèque de sites démo et je souhaite un site professionnel pour mon café.',
      ar: 'مرحباً، رأيت مكتبة المواقع التجريبية وأريد موقعاً احترافياً لمقهاي.',
      en: 'Hello, I saw the demo website library and I would like a professional website for my café.'
    };
    var message = messages[lang] || messages.fr;
    var waMessage = waMessages[lang] || waMessages.fr;
    var href = DEMO_WHATSAPP_LINK + '?text=' + encodeURIComponent(waMessage);

    ticker.classList.toggle('is-rtl', lang === 'ar');
    ticker.setAttribute('aria-label', lang === 'ar' ? 'إعلان تجريبي واتساب' : (lang === 'en' ? 'Demo website announcement' : 'Annonce de démonstration'));

    var first = document.createElement('div');
    first.className = 'm-demo-ticker-copy';
    first.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    var link = document.createElement('a');
    link.className = 'm-demo-ticker-link';
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = message;
    first.appendChild(link);

    var second = document.createElement('div');
    second.className = 'm-demo-ticker-copy';
    second.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    second.setAttribute('aria-hidden', 'true');
    var duplicate = document.createElement('span');
    duplicate.textContent = message;
    second.appendChild(duplicate);

    track.textContent = '';
    track.appendChild(first);
    track.appendChild(second);

    var copyWidth = first.getBoundingClientRect().width;
    var duration = copyWidth > 0 ? copyWidth / 62 : 20;
    track.style.setProperty('--ticker-duration', duration.toFixed(2) + 's');
    track.style.setProperty('--ticker-duration-slow', (duration * 3).toFixed(2) + 's');
    var height = ticker.getBoundingClientRect().height;
    if (app) app.style.setProperty('--demo-ticker-height', height + 'px');
  }

  /* ---------- Language ---------- */
  function applyLang(lang) {
    lang = lang === 'ar' ? 'ar' : (lang === 'en' ? 'en' : 'fr');
    currentLang = lang;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

    Array.prototype.forEach.call(document.querySelectorAll('[data-fr]'), function (el) {
      var value = lang === 'en' ? (el.getAttribute('data-en') || el.getAttribute('data-fr'))
                               : el.getAttribute('data-' + lang);
      if (value !== null) el.textContent = value;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ph-fr]'), function (el) {
      var ph = el.getAttribute('data-ph-' + lang);
      if (ph !== null) el.setAttribute('placeholder', ph);
    });

    langButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-lang-btn') === lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    var title = lang === 'ar' ? SITE.titleAr : (lang === 'en' ? (SITE.titleEn || SITE.titleFr) : SITE.titleFr);
    if (title) document.title = title;

    var openState = isOpenNow();
    var statusText = document.getElementById('statusText');
    var statusDot = document.getElementById('statusDot');
    if (statusText && openState !== null) {
      statusDot.classList.toggle('closed', !openState);
      var fr = openState ? 'Ouvert maintenant' : 'Fermé actuellement';
      var ar = openState ? 'مفتوح الآن' : 'مغلق حالياً';
      var en = openState ? 'Open now' : 'Currently closed';
      statusText.setAttribute('data-fr', fr);
      statusText.setAttribute('data-ar', ar);
      statusText.setAttribute('data-en', en);
      statusText.textContent = lang === 'ar' ? ar : (lang === 'en' ? en : fr);
    }

    buildDemoTicker(lang);
    if (typeof refreshLightboxCaption === 'function') refreshLightboxCaption();
    renderCart();
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
  }
  langButtons.forEach(function (btn) {
    btn.addEventListener('click', function () { applyLang(btn.getAttribute('data-lang-btn')); });
  });
  var saved = null, queryLang = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
  try { queryLang = new URLSearchParams(window.location.search).get('lang'); } catch (e) {}
  applyLang(queryLang === 'ar' || queryLang === 'en' || queryLang === 'fr' ? queryLang
           : (saved === 'en' || saved === 'fr' ? saved : 'ar'));

  /* ---------- Ticker resize ---------- */
  var tickerResizeTimer = null;
  window.addEventListener('resize', function () {
    if (tickerResizeTimer) window.clearTimeout(tickerResizeTimer);
    tickerResizeTimer = window.setTimeout(function () { buildDemoTicker(currentLang); }, 120);
  });

  /* ---------- Views: home <-> category slides / search ---------- */
  var views = Array.prototype.slice.call(document.querySelectorAll('.view'));
  var homeView = document.getElementById('view-home');
  var searchView = document.getElementById('view-search');
  var currentCat = null;

  function showView(key) {
    currentCat = CATEGORY_ORDER.indexOf(key) !== -1 ? key : null;
    views.forEach(function (v) {
      var active = currentCat ? v.id === 'view-' + currentCat : v === homeView;
      v.classList.toggle('is-active', active);
    });
    window.scrollTo(0, 0);
  }
  function showSearchView() {
    currentCat = null;
    views.forEach(function (v) { v.classList.toggle('is-active', v === searchView); });
    window.scrollTo(0, 0);
  }
  function openCategory(key, push) {
    if (CATEGORY_ORDER.indexOf(key) === -1) { showView(null); return; }
    showView(key);
    if (push !== false && ('#' + key) !== window.location.hash) {
      try { history.pushState(null, '', '#' + key); } catch (e) { window.location.hash = key; }
    }
  }
  function goHome(push) {
    showView(null);
    if (push !== false && window.location.hash) {
      try { history.pushState(null, '', window.location.pathname + window.location.search); } catch (e) {}
    }
  }
  function stepCategory(dir) {
    if (!currentCat) return;
    var i = CATEGORY_ORDER.indexOf(currentCat);
    var next = i + dir;
    if (next < 0 || next >= CATEGORY_ORDER.length) { goHome(); return; }
    openCategory(CATEGORY_ORDER[next]);
  }
  function viewFromHash() {
    var key = (window.location.hash || '').replace('#', '');
    if (CATEGORY_ORDER.indexOf(key) !== -1) showView(key); else showView(null);
  }

  document.addEventListener('click', function (ev) {
    var opener = ev.target.closest ? ev.target.closest('[data-open]') : null;
    if (opener) { openCategory(opener.getAttribute('data-open')); return; }
    var back = ev.target.closest ? ev.target.closest('[data-go-home]') : null;
    if (back) { goHome(); return; }
    var nav = ev.target.closest ? ev.target.closest('[data-nav]') : null;
    if (nav) { stepCategory(nav.getAttribute('data-nav') === 'next' ? 1 : -1); }
  });

  window.addEventListener('hashchange', viewFromHash);
  window.addEventListener('popstate', viewFromHash);
  viewFromHash();

  /* ---------- Swipe between slides ---------- */
  var touchStartX = null, touchStartY = null;
  document.addEventListener('touchstart', function (ev) {
    if (!currentCat || ev.touches.length !== 1) { touchStartX = null; return; }
    touchStartX = ev.touches[0].clientX; touchStartY = ev.touches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchend', function (ev) {
    if (touchStartX === null || !currentCat) return;
    var t = ev.changedTouches[0];
    var dx = t.clientX - touchStartX, dy = t.clientY - touchStartY;
    touchStartX = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    var rtl = document.documentElement.getAttribute('dir') === 'rtl';
    var swipeNext = rtl ? dx > 0 : dx < 0;
    stepCategory(swipeNext ? 1 : -1);
  }, { passive: true });

  document.addEventListener('keydown', function (ev) {
    if (!currentCat) return;
    if (ev.key === 'ArrowRight') stepCategory(1);
    else if (ev.key === 'ArrowLeft') stepCategory(-1);
    else if (ev.key === 'Escape') goHome();
  });

  /* ---------- Live search ---------- */
  var searchInput = document.getElementById('searchInput');
  var searchResults = document.getElementById('searchResults');
  var searchEmpty = document.getElementById('searchEmpty');
  var searchCount = document.getElementById('searchCount');
  var searchQuery = document.getElementById('searchQuery');
  var searchIndex = null;

  function normalizeText(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
  }
  function buildSearchIndex() {
    if (searchIndex) return searchIndex;
    searchIndex = [];
    Array.prototype.forEach.call(document.querySelectorAll('.cat-view[data-cat]'), function (section) {
      var titleEl = section.querySelector('.cat-title');
      var catLabel = titleEl ? titleEl.textContent : section.getAttribute('data-cat');
      Array.prototype.forEach.call(section.querySelectorAll('[data-add]'), function (btn) {
        var card = btn.closest('article');
        var img = card ? card.querySelector('img') : null;
        searchIndex.push({
          nameFr: btn.getAttribute('data-name-fr'),
          nameAr: btn.getAttribute('data-name-ar'),
          price: parseInt(btn.getAttribute('data-price'), 10),
          img: img ? img.getAttribute('src') : null,
          catLabel: catLabel
        });
      });
    });
    return searchIndex;
  }
  function renderSearch(query) {
    if (!searchResults) return;
    var q = normalizeText(query);
    var results = buildSearchIndex().filter(function (it) {
      return normalizeText(it.nameFr).indexOf(q) !== -1 || normalizeText(it.catLabel).indexOf(q) !== -1;
    });
    searchResults.textContent = '';
    results.forEach(function (it) {
      var row = document.createElement('article');
      row.className = 'search-row';

      var media = document.createElement('div');
      media.className = 'search-media';
      if (it.img) {
        var im = document.createElement('img');
        im.src = it.img; im.alt = it.nameFr; im.loading = 'lazy';
        im.onerror = function () { im.remove(); };
        media.appendChild(im);
      } else {
        var ph = document.createElement('span');
        ph.className = 'zz-ph';
        ph.setAttribute('aria-hidden', 'true');
        ph.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5Z"/><path d="M16 10.5h1.6a2.9 2.9 0 0 1 0 5.8H16"/></svg>';
        media.appendChild(ph);
      }
      row.appendChild(media);

      var info = document.createElement('div');
      info.className = 'search-info';
      var nm = document.createElement('span');
      nm.className = 'search-name'; nm.setAttribute('dir', 'auto');
      nm.textContent = currentLang === 'ar' ? (it.nameAr || it.nameFr) : it.nameFr;
      info.appendChild(nm);
      var chip = document.createElement('span');
      chip.className = 'search-cat';
      chip.textContent = it.catLabel;
      info.appendChild(chip);
      row.appendChild(info);

      var pr = document.createElement('span');
      pr.className = 'search-price'; pr.setAttribute('dir', 'ltr');
      pr.textContent = it.price.toLocaleString('fr-DZ') + ' DA';
      row.appendChild(pr);

      var add = document.createElement('button');
      add.type = 'button'; add.className = 'add-btn'; add.textContent = '+';
      add.setAttribute('data-add', '');
      add.setAttribute('data-name-fr', it.nameFr);
      add.setAttribute('data-name-ar', it.nameAr || it.nameFr);
      add.setAttribute('data-price', String(it.price));
      row.appendChild(add);

      searchResults.appendChild(row);
    });
    if (searchCount) searchCount.textContent = String(results.length);
    if (searchQuery) searchQuery.textContent = '« ' + query.trim() + ' »';
    if (searchEmpty) searchEmpty.hidden = results.length > 0;
  }
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      var q = searchInput.value.trim();
      if (q.length < 2) {
        if (searchView && searchView.classList.contains('is-active')) showView(null);
        return;
      }
      renderSearch(q);
      if (!searchView.classList.contains('is-active')) showSearchView();
    });
    searchInput.addEventListener('search', function () {
      if (!searchInput.value.trim()) showView(null);
    });
  }

  /* ---------- Cart (single price per item -> copy or WhatsApp order) ---------- */
  var cartBar = document.getElementById('cartBar');
  var cartCount = document.getElementById('cartCount');
  var cartTotal = document.getElementById('cartTotal');
  var cartWa = document.getElementById('cartWa');
  var cartWaLabel = document.getElementById('cartWaLabel');
  var cartClear = document.getElementById('cartClear');
  var app = document.querySelector('.m-app');
  var waBase = (document.body.getAttribute('data-wa') || '').trim();
  var copiedTimer = null;

  function cartEntries() { return Object.keys(cart).map(function (k) { return cart[k]; }); }
  function fmt(n) { return n.toLocaleString('fr-DZ'); }

  function orderMessage() {
    var entries = cartEntries();
    var total = 0;
    entries.forEach(function (e) { total += e.qty * e.price; });
    var lines = entries.map(function (e) {
      var name = currentLang === 'ar' ? (e.nameAr || e.nameFr) : e.nameFr;
      return '- ' + e.qty + ' x ' + name + ' = ' + fmt(e.qty * e.price) + ' DA';
    });
    if (currentLang === 'ar') {
      return 'مرحباً ' + (SITE.nameAr || SITE.name || '') + '، أريد أن أطلب:\n' + lines.join('\n') + '\nالمجموع: ' + fmt(total) + ' DA';
    }
    if (currentLang === 'en') {
      return 'Hello ' + (SITE.name || '') + ', I would like to order:\n' + lines.join('\n') + '\nTotal: ' + fmt(total) + ' DA';
    }
    return 'Bonjour ' + (SITE.name || '') + ', je commande :\n' + lines.join('\n') + '\nTotal : ' + fmt(total) + ' DA';
  }

  function renderCart() {
    var entries = cartEntries();
    var count = 0, total = 0;
    entries.forEach(function (e) { count += e.qty; total += e.qty * e.price; });
    if (app) app.classList.toggle('has-cart', count > 0);
    if (!cartBar) return;
    cartBar.classList.toggle('show', count > 0);
    if (!count) return;
    if (cartCount) cartCount.textContent = currentLang === 'ar'
      ? count + (count === 1 ? ' صنف في الطلب' : ' أصناف في الطلب')
      : (currentLang === 'en'
        ? count + (count === 1 ? ' item' : ' items')
        : count + (count === 1 ? ' article' : ' articles'));
    if (cartTotal) cartTotal.textContent = fmt(total) + ' DA';

    if (cartWa && waBase) {
      cartWa.setAttribute('href', waBase + (waBase.indexOf('?') === -1 ? '?' : '&') + 'text=' + encodeURIComponent(orderMessage()));
      cartWa.removeAttribute('aria-disabled');
    }
  }

  function copyOrder() {
    var text = orderMessage();
    function done() {
      if (!cartWaLabel) return;
      var original = cartWaLabel.getAttribute('data-' + currentLang) || cartWaLabel.textContent;
      cartWaLabel.textContent = currentLang === 'ar' ? 'تم النسخ ✓' : (currentLang === 'en' ? 'Copied ✓' : 'Copié ✓');
      if (copiedTimer) window.clearTimeout(copiedTimer);
      copiedTimer = window.setTimeout(function () { cartWaLabel.textContent = original; }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else {
      fallbackCopy(text); done();
    }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  if (cartWa && !waBase) {
    cartWa.addEventListener('click', function (ev) {
      ev.preventDefault();
      if (Object.keys(cart).length) copyOrder();
    });
  }

  function addToCart(nameFr, nameAr, price) {
    if (!nameFr || !price) return;
    if (!cart[nameFr]) cart[nameFr] = { nameFr: nameFr, nameAr: nameAr || nameFr, price: price, qty: 0 };
    cart[nameFr].qty++;
    renderCart();
  }

  document.addEventListener('click', function (ev) {
    var addBtn = ev.target.closest ? ev.target.closest('[data-add]') : null;
    if (!addBtn) return;
    addToCart(addBtn.getAttribute('data-name-fr'), addBtn.getAttribute('data-name-ar'),
              parseInt(addBtn.getAttribute('data-price'), 10));
    addBtn.classList.add('added');
    setTimeout(function () { addBtn.classList.remove('added'); }, 700);
  });

  if (cartClear) cartClear.addEventListener('click', function () { cart = {}; renderCart(); });

  /* ---------- Hero carousel + parallax ---------- */
  var heroSlides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
  var heroDots = Array.prototype.slice.call(document.querySelectorAll('.hero-dot'));
  var heroMedia = document.getElementById('heroMedia');
  var heroEl = document.getElementById('hero');
  var heroIndex = 0, heroTimer = null;

  function heroGo(n) {
    if (!heroSlides.length) return;
    heroIndex = ((n % heroSlides.length) + heroSlides.length) % heroSlides.length;
    heroSlides.forEach(function (s, i) { s.classList.toggle('is-active', i === heroIndex); });
    heroDots.forEach(function (d, i) { d.classList.toggle('is-active', i === heroIndex); });
  }
  function heroAuto() {
    if (heroTimer) window.clearInterval(heroTimer);
    heroTimer = window.setInterval(function () { heroGo(heroIndex + 1); }, 4500);
  }
  if (heroSlides.length > 1) {
    heroAuto();
    heroDots.forEach(function (d) {
      d.addEventListener('click', function () { heroGo(parseInt(d.getAttribute('data-slide'), 10)); heroAuto(); });
    });
    var heroTx = null, heroTy = null;
    heroEl.addEventListener('touchstart', function (ev) {
      heroTx = ev.touches[0].clientX; heroTy = ev.touches[0].clientY;
    }, { passive: true });
    heroEl.addEventListener('touchend', function (ev) {
      if (heroTx === null) return;
      var t = ev.changedTouches[0];
      var dx = t.clientX - heroTx, dy = t.clientY - heroTy;
      heroTx = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
      heroGo(heroIndex + (dx < 0 ? 1 : -1));
      heroAuto();
    }, { passive: true });
  }
  window.addEventListener('scroll', function () {
    if (!heroMedia || currentCat) return;
    var y = Math.min(window.scrollY, 500);
    heroMedia.style.transform = 'translateY(' + Math.round(y * 0.16) + 'px)';
  }, { passive: true });

  /* ---------- Gallery lightbox (fullscreen, swipe) ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCaption = document.getElementById('lbCaption');
  var lbCounter = document.getElementById('lbCounter');
  var lbIndex = 0, lbOpen = false;
  var lbPhotos = [];

  function collectPhotos() {
    lbPhotos = [];
    Array.prototype.forEach.call(document.querySelectorAll('.gal-item img'), function (img) {
      lbPhotos.push({
        src: img.getAttribute('src'),
        alt: img.getAttribute('alt') || '',
        capFr: img.getAttribute('data-cap-fr') || '',
        capAr: img.getAttribute('data-cap-ar') || '',
        capEn: img.getAttribute('data-cap-en') || ''
      });
    });
  }
  function captionFor(p) {
    if (!p) return '';
    return currentLang === 'ar' ? (p.capAr || p.capFr) : (currentLang === 'en' ? (p.capEn || p.capFr) : p.capFr);
  }
  function refreshLightboxCaption() {
    if (!lbOpen || !lbPhotos.length) return;
    var p = lbPhotos[lbIndex];
    if (lbCaption) lbCaption.textContent = captionFor(p);
    if (lbCounter) lbCounter.textContent = (lbIndex + 1) + ' / ' + lbPhotos.length;
  }
  function lbShow(n) {
    if (!lbPhotos.length) collectPhotos();
    if (!lbPhotos.length) return;
    lbIndex = ((n % lbPhotos.length) + lbPhotos.length) % lbPhotos.length;
    var p = lbPhotos[lbIndex];
    lbImg.src = p.src;
    lbImg.alt = p.alt;
    refreshLightboxCaption();
  }
  function openLightbox(n) {
    if (!lightbox) return;
    collectPhotos();
    lbOpen = true;
    lbShow(n);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox) return;
    lbOpen = false;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }
  if (lightbox) {
    document.addEventListener('click', function (ev) {
      var t = ev.target.closest ? ev.target.closest('[data-lightbox]') : null;
      if (t) openLightbox(parseInt(t.getAttribute('data-lightbox'), 10));
    });
    document.addEventListener('keydown', function (ev) {
      var t = ev.target.closest ? ev.target.closest('[data-lightbox]') : null;
      if (t && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        openLightbox(parseInt(t.getAttribute('data-lightbox'), 10));
      }
    });
    var lbClose = document.getElementById('lbClose');
    var lbPrev = document.getElementById('lbPrev');
    var lbNext = document.getElementById('lbNext');
    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', function () { lbShow(lbIndex - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { lbShow(lbIndex + 1); });
    lightbox.addEventListener('click', function (ev) { if (ev.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', function (ev) {
      if (!lbOpen) return;
      if (ev.key === 'Escape') { ev.stopPropagation(); closeLightbox(); }
      else if (ev.key === 'ArrowLeft') { ev.stopPropagation(); lbShow(lbIndex + (currentLang === 'ar' ? 1 : -1)); }
      else if (ev.key === 'ArrowRight') { ev.stopPropagation(); lbShow(lbIndex + (currentLang === 'ar' ? -1 : 1)); }
    }, true);
    var lbTx = null, lbTy = null;
    lightbox.addEventListener('touchstart', function (ev) {
      lbTx = ev.touches[0].clientX; lbTy = ev.touches[0].clientY;
    }, { passive: true });
    lightbox.addEventListener('touchend', function (ev) {
      if (lbTx === null) return;
      var t = ev.changedTouches[0];
      var dx = t.clientX - lbTx, dy = t.clientY - lbTy;
      lbTx = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
      lbShow(lbIndex + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }
})();
