(() => {
let S = window.SITE;
// معاينة المحرر: يمرّر الإعداد عبر window.name داخل iframe فقط
if (parent !== window && /preview/.test(location.search)) { try { S = Object.assign({}, S, JSON.parse(window.name)); } catch (e) {} }
const L = S.labels, $ = (id) => document.getElementById(id);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const wa = (m) => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(m)}`;
const root = document.documentElement;
// احترام اللغة المحفوظة قبل أن تعيد extras.js الرسم (تجنّب وميض الاتجاه)
let preLang = S.lang;
try { preLang = localStorage.getItem('site-lang') || S.lang; } catch (e) {}
root.lang = preLang; root.dir = preLang === 'ar' ? 'rtl' : 'ltr';
Object.entries(S.theme).forEach(([k, v]) => root.style.setProperty('--' + k, v));
document.title = `${S.name} | ${S.tagline}`;
document.querySelector('meta[name=description]').content = S.about.slice(0, 150);

// header
const brand = $('brand');
if (S.logo) { const i = el('img'); i.src = S.logo; i.alt = S.name; i.onerror = () => i.remove(); brand.append(i); }
brand.append(el('span', '', S.name));
[['about', L.about], ['services', L.services], ['catalog', L.catalog], ['booking', L.booking], ['contact', L.contact]]
  .filter(([id]) => S.sections[id] !== false)
  .forEach(([id, t]) => { const a = el('a', '', t); a.href = '#' + id; $('nav').append(a); });

// hero
$('h1').textContent = S.name; $('tag').textContent = S.tagline;
if (S.heroImage) $('hero').style.backgroundImage = `linear-gradient(#0007,#0007),url(${S.heroImage})`;
const b1 = el('a', 'btn', L.whatsapp); b1.href = wa(L.hello); b1.target = '_blank'; b1.rel = 'noopener';
const b2 = el('a', 'btn ghost', L.call); b2.href = 'tel:' + S.phone;
$('cta').append(b1, b2);
if ($('waFloat')) $('waFloat').href = wa(L.hello); // زر واتساب العائم محذوف في النسخة التجريبية

// sections
['about', 'services', 'catalog', 'booking', 'contact'].forEach((id) => {
  if (S.sections[id] === false) $(id).remove(); else $(id).querySelector('h2').textContent = L[id];
});
$('about').querySelector('p').textContent = S.about;

if (S.sections.services) S.services.forEach((s) => {
  const c = el('div', 'card'); c.append(el('div', 'ico', s.icon || ''), el('h3', '', s.title), el('p', '', s.desc));
  $('serviceList').append(c);
});

if (S.sections.catalog) S.products.forEach((p) => {
  const c = el('div', 'card');
  if (p.img) { const i = el('img'); i.src = p.img; i.alt = p.name; i.loading = 'lazy'; i.onerror = () => i.remove(); c.append(i); }
  c.append(el('h3', '', p.name), el('p', '', p.desc || ''), el('strong', '', p.price ? `${p.price} ${S.currency}` : ''));
  const a = el('a', 'btn', L.order); a.href = wa(`${L.orderMsg} ${p.name}`); a.target = '_blank'; a.rel = 'noopener';
  c.append(a); $('productList').append(c);
});

if (S.sections.booking) {
  const f = $('bookForm');
  [['name', 'text', L.fName], ['phone', 'tel', L.fPhone], ['service', 'select', L.fService],
   ['date', 'date', L.fDate], ['time', 'time', L.fTime], ['note', 'textarea', L.fNote]].forEach(([n, t, lab]) => {
    const w = el('label', '', lab); let i;
    if (t === 'select') { i = el('select'); S.services.forEach((s) => { const o = el('option', '', s.title); o.value = s.title; i.append(o); }); }
    else if (t === 'textarea') i = el('textarea');
    else { i = el('input'); i.type = t; }
    i.name = n; if (n !== 'note') i.required = true;
    w.append(i); f.append(w);
  });
  const sb = el('button', 'btn', L.send); sb.type = 'submit'; f.append(sb);
  f.onsubmit = (e) => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(f));
    const msg = [L.bookMsg, `${L.fName}: ${d.name}`, `${L.fPhone}: ${d.phone}`, `${L.fService}: ${d.service}`,
      `${L.fDate}: ${d.date} ${d.time}`, d.note && `${L.fNote}: ${d.note}`].filter(Boolean).join('\n');
    window.open(wa(msg), '_blank');
  };
}

// contact
if (S.sections.contact !== false) {
  const info = $('info');
  [['📞', S.phone, 'tel:' + S.phone], ['✉', S.email, S.email && 'mailto:' + S.email],
   ['📍', S.address, S.mapUrl], ['f', S.social.facebook && 'Facebook', S.social.facebook],
   ['◎', S.social.instagram && 'Instagram', S.social.instagram]].forEach(([ic, txt, href]) => {
    if (!txt) return; const p = el('p'); p.append(ic + ' ');
    if (href) { const a = el('a', '', txt); a.href = href; a.rel = 'noopener'; p.append(a); } else p.append(txt);
    info.append(p);
  });
  const h = $('hours'); h.append(el('h3', '', L.hoursTitle));
  const tb = el('table'); S.hours.forEach(([d, t]) => { const r = el('tr'); r.append(el('td', '', d), el('td', '', t)); tb.append(r); });
  h.append(tb);
}
document.querySelector('meta[name=theme-color]').content = S.theme.primary;
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !/preview/.test(location.search)) navigator.serviceWorker.register('sw.js');
$('foot').textContent = `© ${new Date().getFullYear()} ${S.name} — ${L.rights}`;
})();
