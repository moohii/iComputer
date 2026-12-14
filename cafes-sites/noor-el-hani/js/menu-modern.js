/* ============================================================
   Noor El Hani — QR Menu behaviour
   Home view <-> category slides (click or swipe) · FR/AR/EN · WhatsApp cart (single price per item)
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

  var CATEGORY_ORDER = ['patisseries', 'gateaux-traditionnels', 'sales', 'gateaux', 'tartes', 'cafe-the'];

  /* ---------- Open-now status (Fri 16:00-23:00, other days 11:00-23:00) ---------- */
  function toMin(v) {
    if (!v || v.indexOf(':') === -1) return null;
    var p = v.split(':'), h = parseInt(p[0], 10), m = parseInt(p[1], 10);
    return (isNaN(h) || isNaN(m)) ? null : h * 60 + m;
  }
  function isOpenNow() {
    var close = toMin(SITE.closes || '23:00');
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

    requestAnimationFrame(function () {
      var copyWidth = first.getBoundingClientRect().width;
      var duration = copyWidth > 0 ? copyWidth / 62 : 20;
      track.style.setProperty('--ticker-duration', duration.toFixed(2) + 's');
      track.style.setProperty('--ticker-duration-slow', (duration * 3).toFixed(2) + 's');
      var height = ticker.getBoundingClientRect().height;
      if (app) app.style.setProperty('--demo-ticker-height', height + 'px');
    });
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
           : (saved === 'ar' || saved === 'en' ? saved : 'fr'));

  /* ---------- Ticker resize ---------- */
  var tickerResizeTimer = null;
  window.addEventListener('resize', function () {
    if (tickerResizeTimer) window.clearTimeout(tickerResizeTimer);
    tickerResizeTimer = window.setTimeout(function () { buildDemoTicker(currentLang); }, 120);
  });

  /* ---------- Views: home <-> category slides ---------- */
  var views = Array.prototype.slice.call(document.querySelectorAll('.view'));
  var homeView = document.getElementById('view-home');
  var currentCat = null;

  function showView(key) {
    currentCat = CATEGORY_ORDER.indexOf(key) !== -1 ? key : null;
    views.forEach(function (v) {
      var active = currentCat ? v.id === 'view-' + currentCat : v === homeView;
      v.classList.toggle('is-active', active);
    });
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

  document.addEventListener('click', function (ev) {
    var opener = ev.target.closest ? ev.target.closest('[data-open]') : null;
    if (opener) { openCategory(opener.getAttribute('data-open')); return; }
    var back = ev.target.closest ? ev.target.closest('[data-go-home]') : null;
    if (back) { goHome(); return; }
    var nav = ev.target.closest ? ev.target.closest('[data-nav]') : null;
    if (nav) { stepCategory(nav.getAttribute('data-nav') === 'next' ? 1 : -1); }
  });

  window.addEventListener('hashchange', function () {
    var key = (window.location.hash || '').replace('#', '');
    if (CATEGORY_ORDER.indexOf(key) !== -1) showView(key); else showView(null);
  });
  window.addEventListener('popstate', function () {
    var key = (window.location.hash || '').replace('#', '');
    if (CATEGORY_ORDER.indexOf(key) !== -1) showView(key); else showView(null);
  });
  (function initHash() {
    var key = (window.location.hash || '').replace('#', '');
    if (CATEGORY_ORDER.indexOf(key) !== -1) showView(key);
  })();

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

  /* ---------- Cart (single price per item -> WhatsApp order) ---------- */
  var cartBar = document.getElementById('cartBar');
  var cartCount = document.getElementById('cartCount');
  var cartTotal = document.getElementById('cartTotal');
  var cartWa = document.getElementById('cartWa');
  var cartClear = document.getElementById('cartClear');
  var app = document.querySelector('.m-app');
  var waBase = (document.body.getAttribute('data-wa') || '').trim();

  function cartEntries() { return Object.keys(cart).map(function (k) { return cart[k]; }); }
  function fmt(n) { return n.toLocaleString('fr-DZ'); }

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
      : count + (currentLang === 'en' ? (count === 1 ? ' item' : ' items') : (count === 1 ? ' article' : ' articles'));
    if (cartTotal) cartTotal.textContent = fmt(total) + ' DA';

    if (cartWa) {
      if (waBase) {
        var lines = entries.map(function (e) {
          var name = currentLang === 'ar' ? (e.nameAr || e.nameFr) : e.nameFr;
          return '- ' + e.qty + ' x ' + name + ' = ' + fmt(e.qty * e.price) + ' DA';
        });
        var message = currentLang === 'ar'
          ? 'مرحباً ' + (SITE.nameAr || SITE.name || '') + '، أريد أن أطلب:\n' + lines.join('\n') + '\nالمجموع: ' + fmt(total) + ' DA'
          : (currentLang === 'en'
            ? 'Hello ' + (SITE.name || '') + ', I would like to order:\n' + lines.join('\n') + '\nTotal: ' + fmt(total) + ' DA'
            : 'Bonjour ' + (SITE.name || '') + ', je commande :\n' + lines.join('\n') + '\nTotal : ' + fmt(total) + ' DA');
        cartWa.setAttribute('href', waBase + (waBase.indexOf('?') === -1 ? '?' : '&') + 'text=' + encodeURIComponent(message));
        cartWa.removeAttribute('aria-disabled');
      } else {
        cartWa.setAttribute('href', '#');
        cartWa.setAttribute('aria-disabled', 'true');
      }
    }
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

})();
