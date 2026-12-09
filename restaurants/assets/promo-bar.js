/* ============================================================
   iComputer Urban Tech DZ — Demo promo marquee behaviour
   Shared by every cafe demo page.
   Source of truth: tools/template/promo-bar.js
   Deployed copy:    sites/assets/promo-bar.js
   ============================================================ */
(function () {
  "use strict";

  var WA_BASE = "https://wa.me/rai.med.elamine";

  function clean(value) {
    return (value || "").replace(/\s+/g, " ").trim();
  }

  function readCafeName() {
    var body = document.body;
    var generic = body.hasAttribute("data-promo-generic");
    var brand = document.querySelector(".brand-name");
    var fr = "";
    var ar = "";

    if (brand) {
      fr = clean(brand.getAttribute("data-fr")) || clean(brand.textContent);
      ar = clean(brand.getAttribute("data-ar")) || fr;
    }

    if (!fr) {
      var heading = document.querySelector("h1");
      if (heading) {
        fr = clean(heading.textContent);
        ar = fr;
      }
    }

    if (generic || !fr) {
      return { fr: "votre restaurant", ar: "مطعمك", generic: true };
    }

    return { fr: fr, ar: ar || fr, generic: false };
  }

  function setText(selector, value) {
    var nodes = document.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = value;
    }
  }

  function init() {
    var bar = document.getElementById("promoBar");
    if (!bar) return;

    var name = readCafeName();

    setText("[data-promo-name-fr]", name.fr);
    setText("[data-promo-name-ar]", name.ar);

    var cta = document.getElementById("promoBarCta");
    if (!cta) return;

    var message;
    if (name.generic) {
      message = "Bonjour, j'ai vu la bibliothèque de sites démo et je souhaite un site professionnel pour mon restaurant. / مرحباً، رأيت مكتبة المواقع التجريبية وأريد موقعاً احترافياً لمقهاي.";
    } else {
      message = "Bonjour, je suis le propriétaire de « " + name.fr + " ». J'ai vu le site démo et je souhaite un site professionnel pour mon établissement. / مرحباً، أنا صاحب « " + name.ar + " ». رأيت الموقع التجريبي وأريد موقعاً احترافياً لمشروعي.";
    }

    cta.href = WA_BASE + "?text=" + encodeURIComponent(message);
    cta.setAttribute(
      "aria-label",
      "WhatsApp — demander un site professionnel" + (name.generic ? "" : " pour " + name.fr)
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
