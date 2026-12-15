/* demo-banner.js — شريط «نسخة تجريبية / للبيع» + زر التواصل مع صاحب الخدمة.
   النصوص تتغير حسب لغة الموقع (ar/fr/en)، واتجاه الحركة كذلك.
   الإعدادات من window.SITE.demo (config.js) ويمكن تجاوزها هنا.
   عند بيع الموقع: اجعل enabled:false في config.js (أو احذف سطر السكربت). */
(() => {
  if (window.__demoBanner) return; window.__demoBanner = true;
  const S = window.SITE || {};
  const DEFAULTS = {
    enabled: true,
    seller: 'icomputerdz',
    whatsapp: 'raimedelamine',
    phone: '',
    site: 'https://icomputer.netlify.app/',
    tickerLabel: { ar: 'للبيع', fr: 'À vendre', en: 'For sale' },
    ticker: {
      ar: 'إعلان: هذا الموقع نسخة تجريبية معروضة للبيع — نُصمّم مواقع بثلاث لغات ووضع ليلي للمحلات والمكاتب — اضغط للتواصل عبر واتساب',
      fr: 'Annonce : ce site est une démo à vendre — nous créons des sites en 3 langues avec mode sombre pour commerces et bureaux — cliquez pour nous écrire sur WhatsApp',
      en: 'Announcement: this site is a demo for sale — we build 3-language sites with dark mode for shops and offices — tap to chat on WhatsApp'
    },
    text: {
      ar: 'نسخة تجريبية — ليست الموقع الرسمي لـ {name}. المنتجات والأسعار للعرض فقط.',
      fr: 'Démo — ce n’est pas le site officiel de {name}. Produits et prix donnés à titre d’exemple.',
      en: 'Demo — this is not the official website of {name}. Products and prices are examples only.'
    },
    cta: {
      ar: 'أنا صاحب النشاط، أريد هذا الموقع',
      fr: 'Je suis le propriétaire, je veux ce site',
      en: 'I own this business — I want this site'
    },
    siteLabel: { ar: 'موقعي ↗', fr: 'Mon site ↗', en: 'My site ↗' },
    lang: { ar: 'العربية', fr: 'Français', en: 'English' },
    tickerDirection: 'auto',   // auto = حسب اللغة، أو left / right
    tickerSeconds: 34,
    respectReducedMotion: false,
    credit: true
  };
  const DEMO = Object.assign({}, DEFAULTS, (S.demo || {}));
  if (!DEMO.enabled) return;

  const pick = (v, l) => (v && typeof v === 'object') ? (v[l] || v.ar || '') : (v || '');
  const curLang = () => {
    const l = (document.documentElement.lang || 'ar').slice(0, 2);
    return ['ar', 'fr', 'en'].includes(l) ? l : 'ar';
  };

  const nm = S.name || document.title;
  const msg = () => `مرحبا، رأيت النسخة التجريبية (${nm}) وأنا صاحب النشاط وأريد شراء الموقع وتخصيصه.\n${location.href}`;
  const wid = String(DEMO.whatsapp || '').replace(/^https?:\/\//, '').replace(/^wa\.me\//, '').replace(/^@/, '');
  const waHref = `https://wa.me/${wid}?text=${encodeURIComponent(msg())}`;

  // لا تُفهرس النسخة التجريبية
  const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex,nofollow'; document.head.append(m);

  // إخفاء نهائي لأي زر واتساب يحمل رقم المحل
  const killShopWa = () => { const w = document.getElementById('waFloat'); if (w) w.remove(); };
  killShopWa();

  const mk = (txt, href, bg) => {
    const a = document.createElement('a');
    a.textContent = txt; a.href = href; a.target = '_blank'; a.rel = 'noopener';
    a.style.cssText = `background:${bg};color:#fff;padding:7px 15px;border-radius:999px;text-decoration:none;white-space:nowrap;font-weight:700`;
    return a;
  };

  /* ── الشريط السفلي الثابت ── */
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;inset-inline:0;inset-block-end:0;z-index:99;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;padding:10px 14px;background:rgba(12,17,26,.92);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#fff;font:600 13.5px Cairo,Tahoma,sans-serif;border-top:1px solid rgba(255,255,255,.12)';
  const txt = document.createElement('span');
  txt.style.cssText = 'flex:1 1 260px;min-width:0;text-align:center;line-height:1.5';
  const a = mk('', waHref, '#25d366');
  const callBtn = DEMO.phone ? mk('', 'tel:' + DEMO.phone, '#2563eb') : null;
  const siteBtn = DEMO.site ? mk('', DEMO.site, 'rgba(255,255,255,.14)') : null;
  const extra = [callBtn, siteBtn].filter(Boolean);
  const x = document.createElement('button');
  x.textContent = '×'; x.setAttribute('aria-label', 'إغلاق');
  x.style.cssText = 'background:none;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:0 4px;opacity:.7';
  x.onclick = () => bar.remove();
  bar.append(txt, a, ...extra, x);
  document.body.append(bar);
  document.body.style.paddingBottom = '64px';

  /* ── الشريط المتحرك العلوي ── */
  const css = document.createElement('style');
  css.textContent = `
@keyframes tkL{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes tkR{from{transform:translateX(-50%)}to{transform:translateX(0)}}
.demo-tk{position:fixed;inset-block-start:0;inset-inline:0;z-index:100;height:42px;display:flex;flex-direction:row;background:linear-gradient(90deg,#8f1111,#c62828 45%,#8f1111);color:#fff;font:700 16px Cairo,Tahoma,sans-serif;text-decoration:none;overflow:hidden;box-shadow:0 6px 18px -10px rgba(0,0,0,.6)}
.demo-tk b{flex:none;display:flex;align-items:center;gap:6px;padding:0 14px;background:rgba(0,0,0,.28);letter-spacing:.5px}
.demo-tk .vp{flex:1;overflow:hidden;display:flex;align-items:center;min-width:0;direction:ltr}
.demo-tk .tr{display:flex;direction:ltr;width:max-content;flex:none;white-space:nowrap;will-change:transform;animation-duration:${DEMO.tickerSeconds}s;animation-timing-function:linear;animation-iteration-count:infinite;animation-name:tkL}
.demo-tk[data-dir="rtl"] .tr,.demo-tk[data-dir="left"] .tr{animation-name:tkL}
.demo-tk[data-dir="ltr"] .tr,.demo-tk[data-dir="right"] .tr{animation-name:tkR}
.demo-tk .tr span{padding:0 44px}
.demo-tk .tr span::after{content:"◆";margin-inline-start:44px;opacity:.45;font-size:9px;vertical-align:middle}
${DEMO.respectReducedMotion ? '@media (prefers-reduced-motion:reduce){.demo-tk .tr{animation:none!important}}' : '@media (prefers-reduced-motion:reduce){.demo-tk .tr{animation-duration:' + DEMO.tickerSeconds + 's!important;animation-iteration-count:infinite!important}}'}
.bar{top:42px!important}`;
  document.head.append(css);

  const tk = document.createElement('a');
  tk.className = 'demo-tk'; tk.href = waHref; tk.target = '_blank'; tk.rel = 'noopener';
  const lab = document.createElement('b');
  const vp = document.createElement('div'); vp.className = 'vp';
  const tr = document.createElement('div'); tr.className = 'tr';
  for (let g = 0; g < 2; g++) {
    const grp = document.createElement('div'); grp.style.cssText = 'display:flex;flex:none;width:max-content';
    for (let i = 0; i < 3; i++) { const sp = document.createElement('span'); grp.append(sp); }
    tr.append(grp);
  }
  vp.append(tr);
  tk.append(lab, vp);
  document.body.prepend(tk);
  document.body.style.paddingTop = '42px';

  /* ── تطبيق النصوص والاتجاه حسب اللغة ── */
  const mode = DEMO.tickerDirection === 'left' || DEMO.tickerDirection === 'right' ? DEMO.tickerDirection : 'auto';
  function paint() {
    const l = curLang();
    txt.textContent = pick(DEMO.text, l).replace('{name}', nm);
    a.textContent = pick(DEMO.cta, l);
    if (callBtn) callBtn.textContent = l === 'ar' ? 'اتصل بي' : l === 'fr' ? 'Appelez-moi' : 'Call me';
    if (siteBtn) siteBtn.textContent = pick(DEMO.siteLabel, l);
    lab.textContent = pick(DEMO.tickerLabel, l);
    const line = pick(DEMO.ticker, l).replace('{name}', nm);
    tr.querySelectorAll('span').forEach((sp) => { sp.dir = l === 'ar' ? 'rtl' : 'ltr'; sp.textContent = line; });
    tk.setAttribute('aria-label', line);
    const rtl = l === 'ar';
    tk.dataset.dir = mode === 'auto' ? (rtl ? 'rtl' : 'ltr') : mode;
  }
  paint();
  window.addEventListener('site:lang', paint);
  const wf = document.getElementById('waFloat'); if (wf) wf.remove();
})();
