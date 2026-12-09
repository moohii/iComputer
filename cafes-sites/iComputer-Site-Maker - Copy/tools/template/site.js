/* ============================================================
   iComputer Urban Tech DZ — Café Vitrine
   Language switch · menu tabs · opening status · reveal
   ============================================================ */
(function () {
  'use strict';

  var SITE = window.SITE_DATA || {};
  var STORAGE_KEY = 'cafe_lang_' + (SITE.slug || 'site');

  var html = document.documentElement;
  var langButtons = Array.prototype.slice.call(document.querySelectorAll('[data-lang-btn]'));
  var mobileNav = document.getElementById('mobileNav');
  var menuBtn = document.getElementById('menuBtn');
  var currentLang = 'fr';

  /* ---------- Language ---------- */
  function applyLang(lang) {
    lang = lang === 'ar' ? 'ar' : 'fr';
    currentLang = lang;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

    Array.prototype.forEach.call(document.querySelectorAll('[data-fr]'), function (el) {
      var value = el.getAttribute('data-' + lang);
      if (value !== null) el.textContent = value;
    });

    langButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-lang-btn') === lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    var title = lang === 'ar' ? SITE.titleAr : SITE.titleFr;
    if (title) document.title = title;
    var desc = document.querySelector('meta[name="description"]');
    var descText = lang === 'ar' ? SITE.descAr : SITE.descFr;
    if (desc && descText) desc.setAttribute('content', descText);

    var waMessage = lang === 'ar'
      ? 'مرحباً ' + (SITE.nameAr || SITE.name || '') + '، أرغب في حجز طاولة.'
      : 'Bonjour ' + (SITE.name || '') + ', je souhaite réserver une table.';
    Array.prototype.forEach.call(document.querySelectorAll('[data-wa]'), function (link) {
      var base = link.getAttribute('data-wa');
      if (!base) return;
      link.setAttribute('href', base + (base.indexOf('?') === -1 ? '?' : '&') + 'text=' + encodeURIComponent(waMessage));
    });

    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
  }

  langButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyLang(btn.getAttribute('data-lang-btn'));
    });
  });

  var saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
  var queryLang = null;
  try { queryLang = new URLSearchParams(window.location.search).get('lang'); } catch (e) {}
  applyLang(queryLang === 'ar' ? 'ar' : (queryLang === 'fr' ? 'fr' : (saved === 'ar' ? 'ar' : 'fr')));

  /* ---------- Mobile nav ---------- */
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      var open = mobileNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Header shadow ---------- */
  var header = document.getElementById('siteHeader');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.menu-tab'));
  var items = Array.prototype.slice.call(document.querySelectorAll('.menu-item'));
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var filter = tab.getAttribute('data-filter');
      tabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      items.forEach(function (item) {
        var show = filter === 'all' || item.getAttribute('data-cat') === filter;
        item.classList.toggle('hidden', !show);
      });
    });
  });

  /* ---------- Opening status ---------- */
  function toMin(value) {
    if (!value || value.indexOf(':') === -1) return null;
    var parts = value.split(':');
    var h = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    if (isNaN(h) || isNaN(m)) return null;
    return h * 60 + m;
  }

  function isOpenNow() {
    var o = toMin(SITE.opens);
    var c = toMin(SITE.closes);
    if (o === null && c === null) return null;
    if (o === 0 && c === 1439) return true;

    var now = new Date();
    var n = now.getHours() * 60 + now.getMinutes();

    if (o !== null && c !== null) {
      var close = c === 0 ? 1440 : c;
      if (close <= o) close += 1440;
      if (n < o) n += 1440;
      return n >= o && n < close;
    }
    if (o !== null) {
      var assumedClose = 23 * 60;
      return n >= o && n < assumedClose;
    }
    if (c !== null) {
      var open = 6 * 60;
      var cc = c === 0 ? 1440 : c;
      if (cc <= open) cc += 1440;
      if (n < open) n += 1440;
      return n >= open && n < cc;
    }
    return null;
  }

  var openState = isOpenNow();
  var statusWrap = document.getElementById('statusWrap');
  var statusDot = document.getElementById('statusDot');
  var statusText = document.getElementById('statusText');
  if (statusWrap) {
    if (openState === null) {
      statusWrap.style.display = 'none';
    } else {
      statusDot.classList.toggle('closed', !openState);
      statusText.setAttribute('data-fr', openState ? 'Ouvert maintenant' : 'Fermé actuellement');
      statusText.setAttribute('data-ar', openState ? 'مفتوح الآن' : 'مغلق حالياً');
      statusText.textContent = currentLang === 'ar'
        ? (openState ? 'مفتوح الآن' : 'مغلق حالياً')
        : (openState ? 'Ouvert maintenant' : 'Fermé actuellement');
    }
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
