/* extras.js — طبقة إضافية لهذا الزبون:
   لغات (ar/fr/en) · الوضع الداكن · ساعة وطقس · خلفية تتغير مع ساعات اليوم
   · بطاقات وأيقونات بطابع iOS · نافذة «نسخة تجريبية / للبيع».
   لا يعدّل style.css ولا app.js: يعيد بناء الواجهة بعد app.js. */
(() => {
  'use strict';
  /* معاينة المحرر: يمرّر الإعداد عبر window.name داخل iframe فقط */
  const PREVIEW = parent !== window && /preview/.test(location.search);
  if (PREVIEW) { try { window.SITE = Object.assign({}, window.SITE, JSON.parse(window.name)); } catch (e) {} }
  const S = window.SITE;
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const LANGS = ['ar', 'fr', 'en'];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ───────────────────────── نصوص الواجهة ───────────────────────── */
  const UI = {
    ar: {
      locale: 'ar-DZ',
      langLabel: 'اللغة', themeLabel: 'المظهر',
      themeAuto: 'تلقائي', themeLight: 'نهاري', themeDark: 'ليلي',
      menu: 'القائمة', close: 'إغلاق', saleNav: 'الموقع للبيع',
      demoChip: 'نسخة تجريبية · معروضة للبيع',
      demoTitle: 'موقع تجريبي معروض للبيع',
      demoLead: 'هذا الموقع نموذج تجريبي لعرض خدمات تصاميم المواقع، وليس الموقع الرسمي للنشاط. المنتجات والأسعار والبيانات كلها أمثلة للعرض فقط.',
      demoBuy: 'أريد موقعاً مثل هذا',
      demoVisit: 'زيارة موقعي',
      demoOrder: 'الطلب غير مفعّل',
      demoOrderText: 'هذه نسخة تجريبية، لذلك لا يتم إرسال الطلبات. إن كنت صاحب النشاط وترغب في تشغيل الطلبات عبر واتساب على رقمك، تواصل معنا.',
      owner: 'صاحب النشاط؟ اشترِ الموقع',
      included: 'ما يشمله الموقع',
      includedList: [
        '3 لغات: العربية، الفرنسية، الإنجليزية',
        'وضع ليلي/نهاري + تصميم زجاجي حديث',
        'ساعة حية وحالة الطقس تلقائياً',
        'خلفية تتغير مع الليل والنهار',
        'طلب المنتجات والحجز عبر واتساب',
        'تطبيق قابل للتثبيت (PWA) بدون متجر'
      ],
      demoProducts: 'الأسعار والمنتجات معروضة كمثال فقط — تُستبدل بمنتجاتك الحقيقية.',
      saleTitle: 'الموقع معروض للبيع',
      saleSection: 'هل يعجبك هذا الموقع؟',
      saleText: 'هذه النسخة التجريبية جاهزة: تُخصَّص باسم نشاطك، ألوانك، صورك، منتجاتك وأرقامك، ثم تُرفع على رابط خاص بك خلال وقت قصير. لا اشتراك شهري ولا خدمة مدفوعة.',
      saleFeatures: ['تخصيص كامل', '3 لغات', 'يعمل دون إنترنت بعد أول زيارة', 'رقم واتساب خاص بك', 'تسليم سريع'],
      saleCta: 'اطلب موقعك الآن',
      qty: 'السعر',
      greet: ['ليلة طيبة', 'صباح الخير', 'صباح الخير', 'مساء الخير', 'مساء الخير'],
      weather: 'الطقس', humidity: 'الرطوبة', wind: 'الريح',
      locate: 'استخدم موقعي', myLocation: 'موقعك الحالي',
      wxLoading: 'جارٍ تحميل الطقس…', wxError: 'الطقس غير متاح',
      callToday: 'اتصل بنا', visit: 'زيارة',
      hours: 'أوقات العمل', contact: 'تواصل',
      demoNote: 'بيانات تجريبية',
      langNames: { ar: 'العربية', fr: 'Français', en: 'English' },
      conditions: { clear: 'صافٍ', partly: 'غائم جزئياً', cloudy: 'غائم', fog: 'ضباب', drizzle: 'رذاذ', rain: 'مطر', snow: 'ثلج', storm: 'عاصفة رعدية' }
    },
    fr: {
      locale: 'fr-FR',
      langLabel: 'Langue', themeLabel: 'Thème',
      themeAuto: 'Auto', themeLight: 'Clair', themeDark: 'Sombre',
      menu: 'Menu', close: 'Fermer', saleNav: 'À vendre',
      demoChip: 'Démo · à vendre',
      demoTitle: 'Site de démonstration à vendre',
      demoLead: 'Ce site est une démonstration de nos réalisations, il ne s’agit pas du site officiel de l’établissement. Les produits, prix et informations sont donnés à titre d’exemple.',
      demoBuy: 'Je veux un site comme celui-ci',
      demoVisit: 'Voir mon site',
      demoOrder: 'Commande désactivée',
      demoOrderText: 'Ceci est une démonstration : aucune commande n’est envoyée. Si vous êtes le propriétaire et souhaitez activer les commandes WhatsApp sur votre numéro, contactez-nous.',
      owner: 'Vous êtes le propriétaire ? Achetez le site',
      included: 'Ce que comprend le site',
      includedList: [
        '3 langues : arabe, français, anglais',
        'Mode sombre/clair + design verre moderne',
        'Horloge en direct et météo automatique',
        'Fond qui change selon le jour et la nuit',
        'Commandes et réservations via WhatsApp',
        'Installation en application (PWA), sans store'
      ],
      demoProducts: 'Prix et produits affichés à titre d’exemple — remplacés par les vôtres.',
      saleTitle: 'Ce site est à vendre',
      saleSection: 'Ce site vous plaît ?',
      saleText: 'Cette démo est prête : personnalisée avec votre nom, vos couleurs, vos photos, vos produits et vos numéros, puis mise en ligne sur votre propre lien en peu de temps. Sans abonnement mensuel.',
      saleFeatures: ['Personnalisation complète', '3 langues', 'Fonctionne hors ligne', 'Votre numéro WhatsApp', 'Livraison rapide'],
      saleCta: 'Commander mon site',
      qty: 'Prix',
      greet: ['Bonne nuit', 'Bonjour', 'Bonjour', 'Bonsoir', 'Bonsoir'],
      weather: 'Météo', humidity: 'Humidité', wind: 'Vent',
      locate: 'Ma position', myLocation: 'Votre position',
      wxLoading: 'Chargement de la météo…', wxError: 'Météo indisponible',
      callToday: 'Appelez-nous', visit: 'Visiter',
      hours: 'Horaires', contact: 'Contact',
      demoNote: 'données de démonstration',
      langNames: { ar: 'العربية', fr: 'Français', en: 'English' },
      conditions: { clear: 'Dégagé', partly: 'Partiellement nuageux', cloudy: 'Nuageux', fog: 'Brouillard', drizzle: 'Bruine', rain: 'Pluie', snow: 'Neige', storm: 'Orage' }
    },
    en: {
      locale: 'en-GB',
      langLabel: 'Language', themeLabel: 'Theme',
      themeAuto: 'Auto', themeLight: 'Light', themeDark: 'Dark',
      menu: 'Menu', close: 'Close', saleNav: 'For sale',
      demoChip: 'Demo · for sale',
      demoTitle: 'Demo website for sale',
      demoLead: 'This website is a demo of our web design work, not the establishment’s official site. All products, prices and details are examples only.',
      demoBuy: 'I want a site like this',
      demoVisit: 'Visit my site',
      demoOrder: 'Ordering disabled',
      demoOrderText: 'This is a demo, so no orders are sent. If you own the business and want WhatsApp ordering on your number, get in touch.',
      owner: 'Own this business? Buy the site',
      included: 'What the site includes',
      includedList: [
        '3 languages: Arabic, French, English',
        'Dark/light mode + modern glass design',
        'Live clock and automatic weather',
        'Background that changes with day and night',
        'Product orders and bookings via WhatsApp',
        'Installable app (PWA), no store needed'
      ],
      demoProducts: 'Prices and products are examples only — replaced with the real ones.',
      saleTitle: 'This website is for sale',
      saleSection: 'Do you like this site?',
      saleText: 'This demo is ready: branded with your name, colours, photos, products and numbers, then published on your own link in no time. No monthly fees.',
      saleFeatures: ['Full customisation', '3 languages', 'Works offline', 'Your WhatsApp number', 'Fast delivery'],
      saleCta: 'Order my website',
      qty: 'Price',
      greet: ['Good night', 'Good morning', 'Good morning', 'Good evening', 'Good evening'],
      weather: 'Weather', humidity: 'Humidity', wind: 'Wind',
      locate: 'Use my location', myLocation: 'Your location',
      wxLoading: 'Loading weather…', wxError: 'Weather unavailable',
      callToday: 'Call us', visit: 'Visit',
      hours: 'Opening hours', contact: 'Contact',
      demoNote: 'sample data',
      langNames: { ar: 'العربية', fr: 'Français', en: 'English' },
      conditions: { clear: 'Clear', partly: 'Partly cloudy', cloudy: 'Cloudy', fog: 'Fog', drizzle: 'Drizzle', rain: 'Rain', snow: 'Snow', storm: 'Thunderstorm' }
    }
  };

  /* ───────────────────────── أيقونات SVG ───────────────────────── */
  const P = {
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>',
    moon: '<path d="M20 14.5A8.2 8.2 0 0 1 9.5 4A8.5 8.5 0 1 0 20 14.5Z"/>',
    cloudSun: '<circle cx="8" cy="8" r="3"/><path d="M8 2.6v1.3M2.6 8H4M4.2 4.2l.9.9M11.8 4.2l-.9.9M4.2 11.8l.9-.9"/><path d="M9 18.5h7.2a3.3 3.3 0 0 0 .3-6.6A4.6 4.6 0 0 0 8 12.8a3 3 0 0 0 1 5.7Z"/>',
    cloud: '<path d="M7.5 18.5h9a3.8 3.8 0 0 0 .3-7.6A5.3 5.3 0 0 0 6.3 12.4a3.3 3.3 0 0 0 1.2 6.1Z"/>',
    fog: '<path d="M7.5 15h9a3.8 3.8 0 0 0 .3-7.6A5.3 5.3 0 0 0 6.3 8.9a3.3 3.3 0 0 0 1.2 6.1Z"/><path d="M5 18.5h9M8 21.5h11"/>',
    rain: '<path d="M7.5 14.5h9a3.8 3.8 0 0 0 .3-7.6A5.3 5.3 0 0 0 6.3 8.4a3.3 3.3 0 0 0 1.2 6.1Z"/><path d="M9 17.5l-1 3M13 17.5l-1 3M17 17.5l-1 3"/>',
    drizzle: '<path d="M7.5 14.5h9a3.8 3.8 0 0 0 .3-7.6A5.3 5.3 0 0 0 6.3 8.4a3.3 3.3 0 0 0 1.2 6.1Z"/><path d="M10 18v1.5M14 18v1.5"/>',
    snow: '<path d="M7.5 14.5h9a3.8 3.8 0 0 0 .3-7.6A5.3 5.3 0 0 0 6.3 8.4a3.3 3.3 0 0 0 1.2 6.1Z"/><path d="M9 18.2v2M13 18.2v2M17 18.2v2"/>',
    storm: '<path d="M7.5 14h9a3.8 3.8 0 0 0 .3-7.6A5.3 5.3 0 0 0 6.3 7.9a3.3 3.3 0 0 0 1.2 6.1Z"/><path d="M13 16l-2.5 4h3L11 24"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.2V12l3.3 2.1"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3.5 9.5h17M3.5 14.5h17M12 3a16 16 0 0 1 0 18M12 3a16 16 0 0 0 0 18"/>',
    contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18Z" fill="currentColor" stroke="none"/>',
    phone: '<path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z"/>',
    pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    wa: '<path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.4-4.3A8.5 8.5 0 1 1 20.5 11.6Z"/><path d="M8.6 8.2c-.4 0-.9.2-1.2.6-.4.5-.7 1.1-.5 1.9.4 1.7 2.6 4.2 5.1 5 .9.3 1.6.1 2.2-.4.3-.3.5-.7.4-1.1l-.9-.8-.9.5c-.6-.3-1.3-.9-1.8-1.6l.5-.9-.7-.9c-.5-.3-1.2-.3-1.5.1Z"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    external: '<path d="M14 4h6v6M20 4l-8.5 8.5"/><path d="M18 14v4.5a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2H10"/>',
    bag: '<path d="M5 8h14l-1 12.5H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3.5 12.5 8.5 4.7 8.5-4.7M3.5 16.8 12 21.5l8.5-4.7"/>'
  };
  const ic = (name, cls) => { const s = document.createElement('span'); s.className = 'ic' + (cls ? ' ' + cls : ''); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${P[name] || P.sparkle}</svg>`; return s; };

  /* ───────────────────────── حالة ───────────────────────── */
  let lang = LANGS.includes(store.get('site-lang')) ? store.get('site-lang') : (LANGS.includes(S.lang) ? S.lang : 'ar');
  let themePref = store.get('site-theme') || 'auto';   // auto | light | dark
  let t = null;                                        // حزمة اللغة الحالية
  let wx = null, wxAt = 0, wxLoc = null, wxBusy = false, wxRetry = null;
  try {
    const c = JSON.parse(localStorage.getItem('wx-cache') || 'null');
    if (c && c.d) { wx = c.d; wxAt = c.t || 0; }
  } catch (e) {}
  const saveWx = (d) => { try { localStorage.setItem('wx-cache', JSON.stringify({ t: Date.now(), d })); } catch (e) {} };

  const demoOn = !(S.demo && S.demo.enabled === false);
  const sellerId = String((S.demo && S.demo.whatsapp) || '').replace(/^https?:\/\//, '').replace(/^wa\.me\//, '').replace(/^@/, '');
  const sellerSite = (S.demo && S.demo.site) || '';
  const selMsg = () => { try { return `مرحبا، رأيت النسخة التجريبية (${S.name}) وأريد موقعاً مثل هذا.\n${location.href}`; } catch (e) { return 'مرحبا، أريد موقعاً مثل هذا'; } };
  const sellerLink = (m) => `https://wa.me/${sellerId}?text=${encodeURIComponent(m || selMsg())}`;
  const waLink = (m) => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(m)}`;
  const isFake = (v) => !v || /^[+]?2130{6,}$/.test(String(v).replace(/[\s-]/g, ''));

  const pack = (l) => {
    const base = (S.i18n && S.i18n.ar) || {};
    let cur = (S.i18n && S.i18n[l]) || {};
    /* في معاينة المحرر نعتمد الحقول العربية في الأعلى لأنها ما يعدّله المحرر */
    if (PREVIEW && l === 'ar') {
      cur = Object.assign({}, cur, {
        tagline: S.tagline, about: S.about, currency: S.currency,
        labels: S.labels, services: S.services, products: S.products, hours: S.hours
      });
    }
    return {
      dir: cur.dir || (l === 'ar' ? 'rtl' : 'ltr'),
      locale: cur.locale || base.locale || l,
      currency: cur.currency || S.currency || '',
      address: cur.address || S.address || '',
      tagline: cur.tagline || S.tagline || '',
      about: cur.about || S.about || '',
      labels: Object.assign({}, S.labels || {}, base.labels || {}, cur.labels || {}),
      services: cur.services || base.services || S.services || [],
      products: cur.products || base.products || S.products || [],
      hours: cur.hours || base.hours || S.hours || [],
      ui: Object.assign({}, UI.ar, UI[l] || {})
    };
  };

  /* ───────────────────────── أدوات ───────────────────────── */
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const clear = (n) => { while (n && n.firstChild) n.removeChild(n.firstChild); };
  const fmtPrice = (p) => {
    const v = String(p == null ? '' : p).trim();
    if (/^\d+([.,]\d+)?$/.test(v)) return `${v} ${t.currency}`.trim();
    return v;
  };
  const isImage = (src) => /[./]/.test(String(src || '')) && !/^\p{Emoji}/u.test(String(src || ''));

  /* ───────────────────────── المظهر (داكن/نهاري/تلقائي) ───────────────────────── */
  const systemDark = () => !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  function applyTheme() {
    const dark = themePref === 'dark' || (themePref === 'auto' && systemDark());
    root.dataset.theme = dark ? 'dark' : 'light';
    const meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.content = dark ? '#070a11' : (S.theme && S.theme.primary) || '#1f2d3f';
    const btn = $('themeBtn');
    if (btn) {
      const label = t.ui.themeLabel + ': ' + t.ui['theme' + themePref[0].toUpperCase() + themePref.slice(1)];
      btn.setAttribute('aria-label', label);
      btn.title = label;
      btn.dataset.mode = themePref;
    }
  }
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSys = () => { if (themePref === 'auto') applyTheme(); };
    mq.addEventListener ? mq.addEventListener('change', onSys) : mq.addListener(onSys);
  }

  /* ───────────────────────── ساعات اليوم ───────────────────────── */
  function phaseOf(h) {
    if (h >= 5 && h < 8) return 'dawn';
    if (h >= 8 && h < 17) return 'day';
    if (h >= 17 && h < 20) return 'dusk';
    return 'night';
  }
  function applyTime() {
    const now = new Date();
    root.dataset.time = phaseOf(now.getHours());
  }

  /* ───────────────────────── الطقس ───────────────────────── */
  const COND = (code) => {
    if (code === 0) return { icon: 'sun', key: 'clear' };
    if (code === 1 || code === 2) return { icon: 'cloudSun', key: 'partly' };
    if (code === 3) return { icon: 'cloud', key: 'cloudy' };
    if (code === 45 || code === 48) return { icon: 'fog', key: 'fog' };
    if ([51, 53, 55, 56, 57].includes(code)) return { icon: 'drizzle', key: 'drizzle' };
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { icon: 'rain', key: 'rain' };
    if ([71, 73, 75, 77, 85, 86].includes(code)) return { icon: 'snow', key: 'snow' };
    if ([95, 96, 99].includes(code)) return { icon: 'storm', key: 'storm' };
    return { icon: 'cloud', key: 'cloudy' };
  };
  async function fetchWeather(lat, lon) {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto';
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error('wx');
    return r.json();
  }
  function renderWeather() {
    const box = $('wWeather'); if (!box) return;
    const u = t.ui;
    clear(box);
    const head = el('div', 'w-wx-head');
    head.append(ic('cloud'), el('span', '', u.weather));
    const body = el('div', 'w-wx-body');
    if (!wx) {
      body.append(el('span', 'w-wx-state', wxAt ? u.wxError : u.wxLoading));
    } else {
      const c = wx.current || {};
      const cond = COND(c.weather_code);
      const icon = ic(cond.icon, 'wx-' + cond.icon);
      const main = el('div', 'w-wx-main');
      main.append(el('strong', '', Math.round(c.temperature_2m) + '°'), el('span', '', u.conditions[cond.key]));
      const meta = el('div', 'w-wx-meta');
      meta.append(el('span', '', u.humidity + ' ' + Math.round(c.relative_humidity_2m) + '%'));
      meta.append(el('span', '', u.wind + ' ' + Math.round(c.wind_speed_10m) + ' km/h'));
      body.append(icon, main, meta);
    }
    const city = el('div', 'w-city');
    city.append(ic('pin'), el('span', '', wxLoc ? u.myLocation : ((S.weather && S.weather.city && S.weather.city[lang]) || '')));
    body.append(city);
    box.append(head, body);
  }
  async function loadWeather(force) {
    const w = S.weather || {};
    const lat = wxLoc ? wxLoc[0] : w.lat, lon = wxLoc ? wxLoc[1] : w.lon;
    if (!lat || wxBusy) return;
    if (!force && wx && Date.now() - wxAt < 15 * 60 * 1000) return;
    wxBusy = true;
    try {
      const d = await fetchWeather(lat, lon);
      wx = d; wxAt = Date.now(); saveWx(d);
    } catch (e) {
      if (!wx) wxAt = Date.now();               // لا بيانات إطلاقاً → حالة خطأ
      clearTimeout(wxRetry);                     // إعادة محاولة هادئة
      wxRetry = setTimeout(() => loadWeather(true), 90 * 1000);
    } finally {
      wxBusy = false;
      renderWeather();
    }
  }
  function locateMe() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((p) => {
      wxLoc = [p.coords.latitude, p.coords.longitude];
      wx = null;
      renderWeather();
      loadWeather(true);
    }, () => {}, { timeout: 8000, maximumAge: 600000 });
  }

  /* ───────────────────────── الساعة ───────────────────────── */
  function greetIndex(h) {
    if (h < 5) return 0;
    if (h < 12) return 1;
    if (h < 17) return 2;
    if (h < 22) return 3;
    return 4;
  }
  function tickClock() {
    const time = $('wTime'); if (!time) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    clear(time);
    time.append(el('span', '', hh + ':' + mm), el('span', 'w-sec', ':' + ss));
    const d = $('wDate');
    if (d) {
      try {
        d.textContent = new Intl.DateTimeFormat(t.locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
      } catch (e) { d.textContent = now.toDateString(); }
    }
    const g = $('wGreet');
    if (g) g.textContent = t.ui.greet[Math.min(greetIndex(now.getHours()), t.ui.greet.length - 1)];
    applyTime();
  }

  /* ───────────────────────── نافذة (sheet) ───────────────────────── */
  let lastFocus = null;
  function closeSheet() {
    const s = $('sheet'); if (!s) return;
    s.classList.remove('open');
    s.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function openSheet(opts) {
    const s = $('sheet'), head = $('sheetHead'), body = $('sheetBody'), foot = $('sheetFoot');
    if (!s) return;
    lastFocus = document.activeElement;
    clear(head); clear(body); clear(foot);
    if (opts.tag) head.append(el('span', 'chip chip-soft', opts.tag));
    head.append(el('h3', 'sheet-title', opts.title || ''));
    if (opts.lead) body.append(el('p', 'sheet-lead', opts.lead));
    if (opts.list && opts.list.length) {
      const ul = el('ul', 'sheet-list');
      opts.list.forEach((x) => { const li = el('li'); li.append(ic('check', 'ok'), el('span', '', x)); ul.append(li); });
      body.append(ul);
    }
    if (opts.note) body.append(el('p', 'sheet-note', opts.note));
    (opts.links || []).forEach((l) => {
      const a = el('a', 'btn' + (l.ghost ? ' ghost' : ''), l.label);
      a.href = l.href; a.target = '_blank'; a.rel = 'noopener';
      if (l.icon) a.prepend(ic(l.icon));
      foot.append(a);
    });
    const cl = el('button', 'btn ghost sheet-close', t.ui.close); cl.type = 'button'; cl.onclick = closeSheet; foot.append(cl);
    s.hidden = false;
    void s.offsetWidth;
    s.classList.add('open');
    document.body.style.overflow = 'hidden';
    const x = s.querySelector('.sheet-x'); if (x) x.focus();
  }
  const demoSheet = (extra) => openSheet({
    tag: t.ui.demoChip,
    title: t.ui.demoTitle,
    lead: t.ui.demoLead,
    list: t.ui.includedList,
    note: extra || t.ui.demoProducts,
    links: [
      { label: t.ui.demoBuy, href: sellerLink(), icon: 'wa' },
      sellerSite ? { label: t.ui.demoVisit, href: sellerSite, icon: 'external', ghost: true } : null
    ].filter(Boolean)
  });
  const orderBlocked = (name) => openSheet({
    tag: t.ui.demoChip,
    title: t.ui.demoOrder,
    lead: t.ui.demoOrderText,
    note: name || '',
    links: [
      { label: t.ui.demoBuy, href: sellerLink(), icon: 'wa' },
      sellerSite ? { label: t.ui.demoVisit, href: sellerSite, icon: 'external', ghost: true } : null
    ].filter(Boolean)
  });

  /* ───────────────────────── البناء ───────────────────────── */
  function buildBrand() {
    const b = $('brand'); clear(b); b.href = '#';
    if (S.logo) {
      const i = el('img'); i.src = S.logo; i.alt = S.name; i.onerror = () => i.remove();
      b.append(i);
    }
    b.append(el('span', 'brand-name', S.name));
  }

  function buildNav() {
    const nav = $('nav'); clear(nav);
    const items = [
      ['about', t.labels.about],
      ['services', t.labels.services],
      ['catalog', t.labels.catalog],
      ['booking', t.labels.booking],
      ['contact', t.labels.contact],
      ['sale', demoOn ? t.ui.saleNav : '']
    ].filter(([id, label]) => label && S.sections[id] !== false && document.getElementById(id));
    items.forEach(([id, label]) => { const a = el('a', '', label); a.href = '#' + id; nav.append(a); });
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
      const bar = $('bar'); if (bar) bar.classList.remove('nav-open');
    }));
  }

  function buildTools() {
    const tools = $('tools'); clear(tools);
    const sw = el('div', 'lang-switch');
    sw.setAttribute('role', 'group');
    sw.setAttribute('aria-label', t.ui.langLabel);
    LANGS.forEach((l) => {
      const b = el('button', 'lang-btn' + (l === lang ? ' on' : ''), l.toUpperCase());
      b.type = 'button';
      b.title = t.ui.langNames[l];
      b.setAttribute('aria-pressed', String(l === lang));
      b.onclick = () => setLang(l);
      sw.append(b);
    });
    const th = el('button', 'icon-btn theme-btn');
    th.id = 'themeBtn'; th.type = 'button';
    th.dataset.mode = themePref;
    th.append(ic(themePref === 'dark' ? 'moon' : themePref === 'light' ? 'sun' : 'contrast'));
    th.onclick = () => {
      themePref = themePref === 'auto' ? 'light' : themePref === 'light' ? 'dark' : 'auto';
      store.set('site-theme', themePref);
      applyTheme();
      const btn = $('themeBtn');
      if (btn) { clear(btn); btn.append(ic(themePref === 'dark' ? 'moon' : themePref === 'light' ? 'sun' : 'contrast')); }
    };
    tools.append(sw, th);
    applyTheme();
  }

  function buildHero() {
    const hero = $('hero');
    hero.style.backgroundImage = '';
    $('h1').textContent = S.name;
    $('tag').textContent = t.tagline;
    const photo = $('skyPhoto');
    if (photo) {
      if (S.heroImage) photo.style.backgroundImage = `url("${S.heroImage}")`;
      else photo.style.display = 'none';
    }
    const chip = $('demoChip');
    if (chip) {
      clear(chip);
      if (demoOn) {
        chip.hidden = false;
        chip.append(ic('sparkle'), el('span', '', t.ui.demoChip));
        chip.onclick = () => demoSheet();
      } else chip.hidden = true;
    }
    const cta = $('cta'); clear(cta);
    if (S.sections.catalog !== false) {
      const b = el('button', 'btn', t.labels.order); b.type = 'button';
      b.append(ic('bag'));
      b.onclick = () => { const target = $('catalog'); if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      cta.append(b);
    }
    if (demoOn) {
      const a = el('a', 'btn ghost', t.ui.demoBuy);
      a.href = sellerLink(); a.target = '_blank'; a.rel = 'noopener';
      a.prepend(ic('wa'));
      cta.append(a);
    } else if (!isFake(S.phone)) {
      const a = el('a', 'btn ghost', t.labels.call); a.href = 'tel:' + S.phone; a.prepend(ic('phone')); cta.append(a);
    }
    const meta = $('heroMeta'); if (meta) {
      clear(meta);
      meta.append(ic('pin'), el('span', '', t.address || S.address || ''));
      if (demoOn) meta.append(el('span', 'dot', '•'), el('span', '', t.ui.demoNote));
    }
    buildWidget();
  }

  function buildWidget() {
    const w = $('heroWidget'); if (!w) return;
    clear(w);
    const card = el('div', 'widget glass');
    card.append(el('div', 'widget-glow'));
    const logo = el('div', 'w-logo');
    logo.append(ic('clock'));
    const timeRow = el('div', 'w-time'); timeRow.id = 'wTime';
    const date = el('div', 'w-date'); date.id = 'wDate';
    const greet = el('div', 'w-greet'); greet.id = 'wGreet';
    const left = el('div', 'w-left');
    left.append(logo, timeRow, date, greet);
    const right = el('div', 'w-weather'); right.id = 'wWeather';
    card.append(left, right);
    const act = el('div', 'w-actions');
    const loc = el('button', 'w-btn', ''); loc.type = 'button'; loc.title = t.ui.locate;
    loc.setAttribute('aria-label', t.ui.locate); loc.append(ic('pin'));
    loc.onclick = locateMe;
    act.append(loc);
    card.append(act);
    w.append(card);
    tickClock();
    applyTheme();
    renderWeather();
    loadWeather(false);
  }

  function sectionReady(id) {
    const s = $(id); if (!s) return false;
    return S.sections[id] !== false;
  }

  function buildAbout() {
    const s = $('about'); if (!s) return;
    const h = s.querySelector('h2'); if (h) h.textContent = t.labels.about;
    const p = s.querySelector('p.lead'); if (p) p.textContent = t.about;
  }

  function buildServices() {
    const s = $('services'); if (!s) return;
    if (!sectionReady('services')) { s.remove(); return; }
    const h = s.querySelector('h2'); if (h) h.textContent = t.labels.services;
    const list = $('serviceList'); clear(list);
    t.services.forEach((sv, i) => {
      const c = el('div', 'card service');
      c.style.setProperty('--i', String(i));
      const ttl = el('div', 'card-top');
      ttl.append(el('span', 'ico-emoji', sv.icon || '✦'), el('h3', '', sv.title));
      c.append(ttl, el('p', '', sv.desc || ''));
      list.append(c);
    });
  }

  function buildCatalog() {
    const s = $('catalog'); if (!s) return;
    if (!sectionReady('catalog')) { s.remove(); return; }
    const h = s.querySelector('h2'); if (h) h.textContent = t.labels.catalog;
    const note = $('catalogNote');
    if (note) { note.textContent = demoOn ? t.ui.demoProducts : ''; note.hidden = !demoOn; }
    const list = $('productList'); clear(list);
    t.products.forEach((p, i) => {
      const c = el('div', 'card product');
      c.style.setProperty('--i', String(i));
      const media = el('div', 'p-media');
      if (isImage(p.img)) {
        const im = el('img'); im.src = p.img; im.alt = p.name; im.loading = 'lazy';
        im.onerror = () => { im.remove(); media.append(el('span', 'p-emoji', p.icon || '🍽')); };
        media.append(im);
      } else {
        media.append(el('span', 'p-emoji', p.icon || p.img || '🍽'));
      }
      const body = el('div', 'p-body');
      const top = el('div', 'p-top');
      top.append(el('h3', '', p.name), el('span', 'price', fmtPrice(p.price)));
      body.append(top, el('p', 'p-desc', p.desc || ''));
      const b = el('button', 'btn small', t.labels.order);
      b.type = 'button';
      b.append(ic('wa'));
      b.onclick = () => demoOn ? orderBlocked(p.name) : window.open(waLink(`${t.labels.orderMsg} ${p.name}`), '_blank');
      body.append(b);
      c.append(media, body);
      list.append(c);
    });
  }

  function buildBooking() {
    const s = $('booking'); if (!s) return;
    if (!sectionReady('booking')) { s.remove(); return; }
    const h = s.querySelector('h2'); if (h) h.textContent = t.labels.booking;
    const f = $('bookForm'); clear(f);
    [['name', 'text', t.labels.fName], ['phone', 'tel', t.labels.fPhone], ['service', 'select', t.labels.fService],
      ['date', 'date', t.labels.fDate], ['time', 'time', t.labels.fTime], ['note', 'textarea', t.labels.fNote]].forEach(([n, ty, lab]) => {
      const wrap = el('label', '', lab);
      let input;
      if (ty === 'select') {
        input = el('select');
        t.services.forEach((sv) => { const o = el('option', '', sv.title); o.value = sv.title; input.append(o); });
      } else if (ty === 'textarea') input = el('textarea');
      else { input = el('input'); input.type = ty; }
      input.name = n; if (n !== 'note') input.required = true;
      wrap.append(input); f.append(wrap);
    });
    const sb = el('button', 'btn', t.labels.send); sb.type = 'submit'; f.append(sb);
    f.onsubmit = (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      const msg = [t.labels.bookMsg, `${t.labels.fName}: ${d.name}`, `${t.labels.fPhone}: ${d.phone}`,
        `${t.labels.fService}: ${d.service}`, `${t.labels.fDate}: ${d.date} ${d.time}`,
        d.note && `${t.labels.fNote}: ${d.note}`].filter(Boolean).join('\n');
      if (demoOn) orderBlocked(d.name); else window.open(waLink(msg), '_blank');
    };
  }

  function buildContact() {
    const s = $('contact'); if (!s) return;
    if (S.sections.contact === false) { s.remove(); return; }
    const h = s.querySelector('h2'); if (h) h.textContent = t.labels.contact;
    const info = $('info'); clear(info);
    const rows = [];
    if (!isFake(S.phone)) rows.push(['phone', S.phone, 'tel:' + S.phone]);
    if (S.email) rows.push(['mail', S.email, 'mailto:' + S.email]);
    if (t.address) rows.push(['pin', t.address, S.mapUrl || '']);
    if (S.social && S.social.facebook) rows.push(['globe', 'Facebook', S.social.facebook]);
    if (S.social && S.social.instagram) rows.push(['globe', 'Instagram', S.social.instagram]);
    rows.forEach(([icon, txt, href]) => {
      const p = el('p', 'info-row');
      p.append(ic(icon));
      if (href) { const a = el('a', '', txt); a.href = href; a.rel = 'noopener'; if (href.startsWith('http')) a.target = '_blank'; p.append(a); }
      else p.append(el('span', '', txt));
      info.append(p);
    });
    if (demoOn) {
      const p = el('p', 'info-row');
      p.append(ic('sparkle'), el('span', 'muted', t.ui.demoNote + ' — '));
      const a = el('a', '', t.ui.demoBuy); a.href = sellerLink(); a.target = '_blank'; a.rel = 'noopener';
      p.append(a); info.append(p);
    }
    const hb = $('hours'); clear(hb);
    hb.append(el('h3', '', t.labels.hoursTitle || t.ui.hours));
    const tb = el('table');
    t.hours.forEach(([d, v]) => {
      const tr = el('tr');
      tr.append(el('td', '', d), el('td', 't', v));
      if (/مغلق|Fermé|Closed/i.test(v || '')) tr.classList.add('closed');
      tb.append(tr);
    });
    hb.append(tb);
  }

  function buildSale() {
    const s = $('sale'); if (!s) return;
    if (!demoOn) { s.remove(); return; }
    const h = s.querySelector('h2'); if (h) h.textContent = t.ui.saleSection || t.ui.saleTitle;
    const card = $('saleCard'); clear(card);
    const badge = el('span', 'chip chip-sale', t.ui.demoChip);
    const title = el('h3', 'sale-title', t.ui.saleTitle);
    const text = el('p', 'sale-text', t.ui.saleText);
    const feats = el('div', 'sale-feats');
    t.ui.saleFeatures.forEach((f) => { const x = el('span', 'feat'); x.append(ic('check'), el('span', '', f)); feats.append(x); });
    const acts = el('div', 'sale-actions');
    const buy = el('a', 'btn', t.ui.demoBuy); buy.href = sellerLink(); buy.target = '_blank'; buy.rel = 'noopener';
    buy.prepend(ic('wa'));
    acts.append(buy);
    if (sellerSite) {
      const v = el('a', 'btn ghost', t.ui.demoVisit); v.href = sellerSite; v.target = '_blank'; v.rel = 'noopener';
      v.append(ic('external')); acts.append(v);
    }
    if (!isFake(S.phone) && !demoOn) {
      const c = el('a', 'btn ghost', t.labels.call); c.href = 'tel:' + S.phone; acts.append(c);
    }
    card.append(badge, title, text, feats, acts, el('p', 'sale-note', t.ui.demoProducts));
  }

  function buildFooter() {
    const f = $('foot'); clear(f);
    const line = el('div', 'foot-line');
    line.append(el('span', '', `© ${new Date().getFullYear()} ${S.name} — ${t.labels.rights}`));
    f.append(line);
    if (demoOn) {
      const sub = el('div', 'foot-sub');
      sub.append(el('span', '', 'Demo · ' + ((S.demo && S.demo.seller) || '') + ' — '));
      if (sellerSite) { const a = el('a', '', sellerSite.replace(/^https?:\/\//, '').replace(/\/$/, '')); a.href = sellerSite; a.target = '_blank'; a.rel = 'noopener'; sub.append(a); }
      f.append(sub);
    }
  }

  /* ───────────────────────── الإطلاق ───────────────────────── */
  function render() {
    t = pack(lang);
    root.lang = lang;
    root.dir = t.dir;
    root.dataset.lang = lang;
    document.title = `${S.name} — ${t.tagline}`;
    const md = document.querySelector('meta[name=description]');
    if (md) md.content = t.about.slice(0, 155);
    buildBrand();
    buildNav();
    buildTools();
    buildHero();
    buildAbout();
    buildServices();
    buildCatalog();
    buildBooking();
    buildContact();
    buildSale();
    buildFooter();
    tickClock();
    renderWeather();
    applyTheme();
    revealObserve();
  }

  function setLang(l) {
    if (!LANGS.includes(l) || l === lang) return;
    lang = l; store.set('site-lang', l);
    document.documentElement.classList.add('lang-fade');
    render();
    try { window.dispatchEvent(new CustomEvent('site:lang', { detail: { lang: l } })); } catch (e) {}
    setTimeout(() => document.documentElement.classList.remove('lang-fade'), 260);
    const bar = $('bar'); if (bar) bar.classList.remove('nav-open');
  }

  /* ظهور تدريجي للأقسام */
  let io = null;
  function revealObserve() {
    const items = document.querySelectorAll('.sec, .card, .sale-card');
    if (!('IntersectionObserver' in window)) { items.forEach((n) => n.classList.add('in')); return; }
    if (io) io.disconnect();
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((n) => { if (!n.classList.contains('in')) io.observe(n); });
  }

  /* نجوم الخلفية */
  function buildStars() {
    const s = $('stars'); if (!s) return;
    clear(s);
    for (let i = 0; i < 46; i++) {
      const st = el('i');
      st.style.insetInlineStart = (Math.random() * 100).toFixed(2) + '%';
      st.style.top = (Math.random() * 62).toFixed(2) + '%';
      const sz = (Math.random() * 2 + 1).toFixed(1);
      st.style.width = sz + 'px'; st.style.height = sz + 'px';
      st.style.setProperty('--d', (Math.random() * 4 + 2).toFixed(2) + 's');
      st.style.setProperty('--o', (Math.random() * 0.5 + 0.35).toFixed(2));
      s.append(st);
    }
  }

  /* أحداث عامة */
  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-close]');
    if (c) { e.preventDefault(); closeSheet(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
  const burger = $('burger');
  if (burger) burger.onclick = () => {
    const bar = $('bar'); if (!bar) return;
    const open = bar.classList.toggle('nav-open');
    burger.setAttribute('aria-expanded', String(open));
  };
  window.addEventListener('resize', () => {
    const bar = $('bar'); if (bar && window.innerWidth > 860) bar.classList.remove('nav-open');
  });

  /* ابدأ */
  root.classList.add('js');
  buildStars();
  render();
  setInterval(tickClock, 1000);
  setInterval(applyTime, 60 * 1000);
  setInterval(() => loadWeather(true), 15 * 60 * 1000);
  // إعادة الرسم عند تغيير حجم الشاشة/الاتجاه فقط للعناصر التي تحتاج ذلك
  window.addEventListener('orientationchange', () => setTimeout(tickClock, 200));
})();
