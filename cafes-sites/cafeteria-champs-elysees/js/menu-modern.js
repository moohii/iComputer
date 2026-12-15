/* ============================================================
   iComputer Urban Tech DZ — QR Menus · Modern menu behaviour
   Language FR/AR · category chips · dish sheet · WhatsApp cart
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

  /* ---------- Status (open now) ---------- */
  function toMin(value) {
    if (!value || value.indexOf(':') === -1) return null;
    var parts = value.split(':');
    var h = parseInt(parts[0], 10), m = parseInt(parts[1], 10);
    if (isNaN(h) || isNaN(m)) return null;
    return h * 60 + m;
  }
  function isOpenNow() {
    var o = toMin(SITE.opens), c = toMin(SITE.closes);
    if (o === null && c === null) return null;
    if (o === 0 && c === 1439) return true;
    var now = new Date(), n = now.getHours() * 60 + now.getMinutes();
    if (o !== null && c !== null) {
      var close = c === 0 ? 1440 : c;
      if (close <= o) close += 1440;
      if (n < o) n += 1440;
      return n >= o && n < close;
    }
    if (o !== null) return n >= o && n < 23 * 60;
    if (c !== null) {
      var open = 6 * 60, cc = c === 0 ? 1440 : c;
      if (cc <= open) cc += 1440;
      if (n < open) n += 1440;
      return n >= open && n < cc;
    }
    return null;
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
      var value = lang === 'en'
        ? (el.getAttribute('data-en') || el.getAttribute('data-fr'))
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
    } else if (statusText) {
      var wrap = document.getElementById('statusWrap');
      if (wrap) wrap.style.display = 'none';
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

  /* ---------- Chips filter (restaurant cards) ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.m-chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.m-card'));
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var filter = chip.getAttribute('data-filter');
      chips.forEach(function (c) {
        var active = c === chip;
        c.classList.toggle('active', active);
        c.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      var shown = 0;
      cards.forEach(function (card) {
        var show = filter === 'all' || card.getAttribute('data-cat') === filter;
        card.classList.toggle('hidden', !show);
        if (show) shown++;
      });
      var empty = document.getElementById('emptyState');
      if (empty) empty.classList.toggle('show', shown === 0);
    });
  });

  /* ---------- Cart (add -> WhatsApp order) ---------- */
  var cartBar = document.getElementById('cartBar');
  var cartCount = document.getElementById('cartCount');
  var cartTotal = document.getElementById('cartTotal');
  var cartWa = document.getElementById('cartWa');
  var cartClear = document.getElementById('cartClear');
  var app = document.querySelector('.m-app');
  var waBase = (document.body.getAttribute('data-wa') || '').trim();

  function cartEntries() {
    return Object.keys(cart).map(function (k) { return cart[k]; });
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
    if (cartTotal) cartTotal.textContent = total.toLocaleString('fr-DZ') + ' DA';

    if (waBase) {
      var lines = entries.map(function (e) {
        var name = currentLang === 'ar' ? (e.nameAr || e.nameFr) : e.nameFr;
        return '- ' + e.qty + ' x ' + name + ' = ' + (e.qty * e.price).toLocaleString('fr-DZ') + ' DA';
      });
      var message = currentLang === 'ar'
        ? 'مرحباً ' + (SITE.nameAr || SITE.name || '') + '، أريد أن أطلب:\n' + lines.join('\n') + '\nالمجموع: ' + total.toLocaleString('fr-DZ') + ' DA'
        : (currentLang === 'en'
          ? 'Hello ' + (SITE.name || '') + ', I would like to order:\n' + lines.join('\n') + '\nTotal: ' + total.toLocaleString('fr-DZ') + ' DA'
          : 'Bonjour ' + (SITE.name || '') + ', je commande :\n' + lines.join('\n') + '\nTotal : ' + total.toLocaleString('fr-DZ') + ' DA');
      cartWa.setAttribute('href', waBase + (waBase.indexOf('?') === -1 ? '?' : '&') + 'text=' + encodeURIComponent(message));
      cartWa.removeAttribute('aria-disabled');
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
    if (addBtn) {
      ev.stopPropagation();
      addToCart(addBtn.getAttribute('data-name-fr'), addBtn.getAttribute('data-name-ar'),
                parseInt(addBtn.getAttribute('data-price'), 10));
      addBtn.classList.add('added');
      setTimeout(function () { addBtn.classList.remove('added'); }, 700);
      return;
    }
    var card = ev.target.closest ? ev.target.closest('.m-card') : null;
    if (card) openSheet(card);
  });

  if (cartClear) cartClear.addEventListener('click', function () {
    cart = {};
    renderCart();
  });

  /* ---------- Detail sheet ---------- */
  var backdrop = document.getElementById('sheetBackdrop');
  var sheetVisual = document.getElementById('sheetVisual');
  var sheetName = document.getElementById('sheetName');
  var sheetDesc = document.getElementById('sheetDesc');
  var sheetAdd = document.getElementById('sheetAdd');
  var sheetPrice = document.getElementById('sheetPrice');

  function openSheet(card) {
    if (!backdrop) return;
    var visual = card.querySelector('.m-visual');
    var addBtn = card.querySelector('[data-add]');
    var nameEl = card.querySelector('.m-card-name');
    var descEl = card.querySelector('.m-card-desc');
    if (sheetVisual) sheetVisual.innerHTML = visual ? visual.innerHTML : '';
    if (sheetName) sheetName.textContent = nameEl ? nameEl.textContent : '';
    if (sheetDesc) sheetDesc.textContent = descEl ? descEl.textContent : '';
    if (sheetAdd && addBtn) {
      sheetAdd.setAttribute('data-add', '');
      sheetAdd.setAttribute('data-name-fr', addBtn.getAttribute('data-name-fr') || '');
      sheetAdd.setAttribute('data-name-ar', addBtn.getAttribute('data-name-ar') || '');
      sheetAdd.setAttribute('data-price', addBtn.getAttribute('data-price') || '');
    }
    if (sheetPrice && addBtn) sheetPrice.textContent = addBtn.getAttribute('data-price') + ' DA';
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeSheet() {
    if (!backdrop) return;
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (backdrop) {
    backdrop.addEventListener('click', function (ev) { if (ev.target === backdrop) closeSheet(); });
    var closeBtn = document.getElementById('sheetClose');
    if (closeBtn) closeBtn.addEventListener('click', closeSheet);
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeSheet(); });
  }

  /* ---------- Year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
