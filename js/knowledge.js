/**
 * iComputer Urban Tech DZ — Software & Tech Tools Library Controller
 * Loads data/tools.json, builds searchable index, handles category nav,
 * multi-criteria filtering, sorting, image fallbacks, and accessible detail modal.
 */

(() => {
  const DATA_URL = "data/tools.json";

  const UI_TEXT = {
    ar: {
      allCategories: "الكل",
      resultsCount: (shown, total) => `عرض ${shown} من أصل ${total} برنامج وأداة`,
      detailsBtn: "التفاصيل",
      officialBtn: "الموقع الرسمي",
      downloadBtn: "تحميل رسمي",
      copyLink: "نسخ رابط الأداة",
      linkCopied: "تم نسخ رابط الأداة بنجاح!",
      linkCopyFail: "تعذر نسخ الرابط تلقائياً.",
      bookCta: "طلب تثبيت / دعم تقني",
      categoryService: "خدمة مرتبطة بهذا التصنيف",
      serviceCta: "الخدمة المرتبطة",
      free: "مجاني",
      openSource: "مفتوح المصدر",
      portable: "محمول",
      offline: "بدون إنترنت",
      gpuLabel: "متطلبات كرت الشاشة",
      gpuValues: {
        no: "لا يحتاج",
        optional: "اختياري",
        recommended: "موصى به",
        required: "مطلوب"
      },
      accountLabel: "الحساب",
      accountYes: "يتطلب حساباً",
      accountNo: "لا يتطلب حساباً",
      hardwareTitle: "متطلبات الجهاز",
      beginnerFriendlyLabel: "مناسب للمبتدئين",
      lowSpecFriendlyLabel: "مناسب للأجهزة الضعيفة",
      yes: "نعم",
      no: "لا",
      useCasesTitle: "أبرز الاستخدامات",
      featuresTitle: "المميزات الرئيسية",
      limitationsTitle: "القيود والملاحظات",
      alternativesTitle: "أبرز البدائل",
      specsTitle: "المواصفات والتوافق",
      keywordsTitle: "كلمات مفتاحية",
      noteTitle: "ملاحظة تقنية من iComputer",
      osLabel: "الأنظمة المدعومة",
      licenseLabel: "الترخيص",
      difficultyLabel: "مستوى الاستخدام",
      languagesLabel: "لغات الواجهة",
      updatedLabel: "آخر تحديث",
      licenses: {
        "open-source": "مفتوح المصدر",
        freeware: "مجاني",
        freemium: "مجاني جزئياً",
        paid: "مدفوع"
      },
      difficulties: {
        beginner: "مبتدئ",
        intermediate: "متوسط",
        advanced: "متقدم"
      },
      langNames: {
        ar: "العربية",
        fr: "الفرنسية",
        en: "الإنجليزية",
        zh: "الصينية"
      }
    },
    fr: {
      allCategories: "Tous",
      resultsCount: (shown, total) => `${shown} outil(s) affiché(s) sur ${total}`,
      detailsBtn: "Détails",
      officialBtn: "Site officiel",
      downloadBtn: "Téléchargement officiel",
      copyLink: "Copier le lien",
      linkCopied: "Lien de l'outil copié !",
      linkCopyFail: "Impossible de copier le lien.",
      bookCta: "Demander installation / support",
      categoryService: "Service lié à cette catégorie",
      serviceCta: "Service associé",
      free: "Gratuit",
      openSource: "Open Source",
      portable: "Portable",
      offline: "Hors ligne",
      gpuLabel: "Carte graphique",
      gpuValues: {
        no: "Inutile",
        optional: "Optionnelle",
        recommended: "Recommandée",
        required: "Requise"
      },
      accountLabel: "Compte",
      accountYes: "Compte requis",
      accountNo: "Sans compte",
      hardwareTitle: "Configuration requise",
      beginnerFriendlyLabel: "Adapté aux débutants",
      lowSpecFriendlyLabel: "Adapté aux PC modestes",
      yes: "Oui",
      no: "Non",
      useCasesTitle: "Cas d'utilisation principaux",
      featuresTitle: "Fonctionnalités clés",
      limitationsTitle: "Limites & Remarques",
      alternativesTitle: "Alternatives recommandées",
      specsTitle: "Spécifications & Compatibilité",
      keywordsTitle: "Mots-clés",
      noteTitle: "Note technique iComputer",
      osLabel: "Systèmes compatibles",
      licenseLabel: "Licence",
      difficultyLabel: "Niveau",
      languagesLabel: "Langues",
      updatedLabel: "Mise à jour",
      licenses: {
        "open-source": "Open Source",
        freeware: "Gratuit",
        freemium: "Freemium",
        paid: "Payant"
      },
      difficulties: {
        beginner: "Débutant",
        intermediate: "Intermédiaire",
        advanced: "Avancé"
      },
      langNames: {
        ar: "Arabe",
        fr: "Français",
        en: "Anglais",
        zh: "Chinois"
      }
    },
    en: {
      allCategories: "All",
      resultsCount: (shown, total) => `Showing ${shown} of ${total} tools`,
      detailsBtn: "Details",
      officialBtn: "Official Site",
      downloadBtn: "Official Download",
      copyLink: "Copy tool link",
      linkCopied: "Tool link copied!",
      linkCopyFail: "Unable to copy link.",
      bookCta: "Request setup / support",
      categoryService: "Service related to this category",
      serviceCta: "Related service",
      free: "Free",
      openSource: "Open Source",
      portable: "Portable",
      offline: "Offline",
      gpuLabel: "GPU requirement",
      gpuValues: {
        no: "Not needed",
        optional: "Optional",
        recommended: "Recommended",
        required: "Required"
      },
      accountLabel: "Account",
      accountYes: "Account required",
      accountNo: "No account needed",
      hardwareTitle: "Hardware Requirements",
      beginnerFriendlyLabel: "Beginner friendly",
      lowSpecFriendlyLabel: "Low-spec friendly",
      yes: "Yes",
      no: "No",
      useCasesTitle: "Key Use Cases",
      featuresTitle: "Key Features",
      limitationsTitle: "Limitations & Notes",
      alternativesTitle: "Recommended Alternatives",
      specsTitle: "Specifications & Compatibility",
      keywordsTitle: "Keywords",
      noteTitle: "iComputer Technical Note",
      osLabel: "Supported OS",
      licenseLabel: "License",
      difficultyLabel: "Difficulty",
      languagesLabel: "Interface Languages",
      updatedLabel: "Last Updated",
      licenses: {
        "open-source": "Open Source",
        freeware: "Freeware",
        freemium: "Freemium",
        paid: "Paid"
      },
      difficulties: {
        beginner: "Beginner",
        intermediate: "Intermediate",
        advanced: "Advanced"
      },
      langNames: {
        ar: "Arabic",
        fr: "French",
        en: "English",
        zh: "Chinese"
      }
    }
  };

  const OS_LABELS = {
    windows: "Windows",
    linux: "Linux",
    macos: "macOS",
    android: "Android",
    ios: "iOS",
    web: "Web"
  };

  const DIFFICULTY_RANK = {
    beginner: 1,
    intermediate: 2,
    advanced: 3
  };

  // Internal linking: each library category points to the most relevant service page.
  const CATEGORY_SERVICE = {
    maintenance: "services/computer-maintenance.html",
    "installation-boot": "services/new-computer-setup.html",
    troubleshooting: "services/computer-maintenance.html",
    "hardware-diagnostics": "services/computer-maintenance.html",
    networking: "services/office-network.html",
    "router-management": "services/office-network.html",
    "dns-connectivity": "services/office-network.html",
    "web-development": "website-creation-alger.html",
    databases: "website-creation-alger.html",
    "graphic-design": "website-creation-alger.html",
    "video-editing": "website-creation-alger.html",
    audio: "website-creation-alger.html",
    "media-players": "services/office-support.html",
    "ai-chat": "services/office-support.html",
    "ai-local": "services/office-support.html",
    "ai-coding": "website-creation-alger.html",
    "ai-image": "website-creation-alger.html",
    "ai-video": "website-creation-alger.html",
    "ai-audio": "website-creation-alger.html",
    "ai-automation": "services/office-support.html",
    "linux-distributions": "services/computer-maintenance.html",
    "linux-tools": "services/computer-maintenance.html",
    "linux-learning": "services/computer-maintenance.html",
    "android-phone-management": "services/office-support.html",
    "android-file-transfer": "services/backup-files.html",
    "android-screen-mirroring": "services/office-support.html",
    "android-backup": "services/backup-files.html",
    "android-app-management": "services/office-support.html",
    "android-development": "website-creation-alger.html",
    "android-open-source": "services/office-support.html",
    "android-tv": "services/office-support.html",
    virtualization: "services/office-support.html",
    education: "services/office-support.html",
    business: "services/office-support.html",
    "website-seo": "website-creation-alger.html",
    communication: "services/office-support.html",
    "download-utilities": "services/office-support.html",
    "useful-websites": "website-creation-alger.html"
  };

  const state = {
    categories: [],
    categoryMap: new Map(),
    tools: [],
    search: "",
    category: "all",
    os: "all",
    license: "all",
    difficulty: "all",
    flags: {
      isFree: false,
      isOpenSource: false,
      isPortable: false,
      isOffline: false
    },
    sort: "featured",
    activeModalId: null,
    lastFocusedEl: null
  };

  const els = {};

  function getLang() {
    const lang = document.documentElement.lang;
    return UI_TEXT[lang] ? lang : "ar";
  }

  function getText(obj, lang) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] || obj.en || obj.fr || obj.ar || "";
  }

  function applyPageSeo() {
    const lang = getLang();
    const html = document.documentElement;
    const title = html.getAttribute(`data-seo-title-${lang}`);
    const desc = html.getAttribute(`data-seo-desc-${lang}`);

    if (title) {
      document.title = title;
      document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
      document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", title);
    }
    if (desc) {
      document.querySelector('meta[name="description"]')?.setAttribute("content", desc);
      document.querySelector('meta[property="og:description"]')?.setAttribute("content", desc);
      document.querySelector('meta[name="twitter:description"]')?.setAttribute("content", desc);
    }
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildSearchIndex(tool) {
    const cat = state.categoryMap.get(tool.category);
    const parts = [
      tool.id,
      tool.name,
      tool.category,
      cat ? `${cat.label.ar} ${cat.label.fr} ${cat.label.en}` : "",
      tool.shortDesc?.ar,
      tool.shortDesc?.fr,
      tool.shortDesc?.en,
      tool.fullDesc?.ar,
      tool.fullDesc?.fr,
      tool.fullDesc?.en,
      ...(tool.keywords || []),
      ...(tool.useCases?.ar || []),
      ...(tool.useCases?.fr || []),
      ...(tool.useCases?.en || []),
      ...(tool.features?.ar || []),
      ...(tool.features?.fr || []),
      ...(tool.features?.en || []),
      ...(tool.limitations?.ar || []),
      ...(tool.limitations?.fr || []),
      ...(tool.limitations?.en || []),
      ...(tool.alternatives || []),
      tool.note?.ar,
      tool.note?.fr,
      tool.note?.en,
      tool.hardware?.ar,
      tool.hardware?.fr,
      tool.hardware?.en,
      ...(tool.os || []),
      tool.license,
      ...(tool.languages || []),
      ...(tool.languages || []).map(code =>
        [UI_TEXT.ar.langNames[code], UI_TEXT.fr.langNames[code], UI_TEXT.en.langNames[code]].join(" ")
      )
    ];
    return parts.filter(Boolean).join(" ").toLowerCase();
  }

  function countActiveFilters() {
    let count = 0;
    if (state.search.trim()) count++;
    if (state.category !== "all") count++;
    if (state.os !== "all") count++;
    if (state.license !== "all") count++;
    if (state.difficulty !== "all") count++;
    Object.values(state.flags).forEach(val => {
      if (val) count++;
    });
    return count;
  }

  function getFilteredAndSortedTools() {
    const terms = state.search.trim().toLowerCase().split(/\s+/).filter(Boolean);

    const filtered = state.tools.filter(tool => {
      if (state.category !== "all" && tool.category !== state.category) return false;
      if (state.os !== "all" && !(tool.os || []).includes(state.os)) return false;
      if (state.license !== "all" && tool.license !== state.license) return false;
      if (state.difficulty !== "all" && tool.difficulty !== state.difficulty) return false;

      if (state.flags.isFree && !tool.isFree) return false;
      if (state.flags.isOpenSource && !tool.isOpenSource) return false;
      if (state.flags.isPortable && !tool.isPortable) return false;
      if (state.flags.isOffline && !tool.isOffline) return false;

      if (terms.length > 0) {
        for (const term of terms) {
          if (!tool._searchIndex.includes(term)) return false;
        }
      }
      return true;
    });

    const lang = getLang();
    return filtered.sort((a, b) => {
      switch (state.sort) {
        case "name-asc":
          return a.name.localeCompare(b.name, lang);
        case "name-desc":
          return b.name.localeCompare(a.name, lang);
        case "difficulty":
          return (DIFFICULTY_RANK[a.difficulty] || 9) - (DIFFICULTY_RANK[b.difficulty] || 9);
        case "updated":
          return String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""));
        case "featured":
        default:
          if (Boolean(a.featured) !== Boolean(b.featured)) {
            return a.featured ? -1 : 1;
          }
          return a.name.localeCompare(b.name, lang);
      }
    });
  }

  function renderIconBlock(tool) {
    const cat = state.categoryMap.get(tool.category);
    const fallbackIcon = tool.fallbackIcon || cat?.icon || "i-layers";
    const hasSrc = Boolean(tool.icon && String(tool.icon).trim());
    return `
      <div class="tool-icon-wrap${hasSrc ? "" : " is-fallback"}">
        ${
          hasSrc
            ? `<img class="tool-icon-img" src="${escapeHtml(tool.icon)}" alt="${escapeHtml(tool.name)}" loading="lazy" decoding="async" width="34" height="34" />`
            : ""
        }
        <span class="tool-icon-fallback" aria-hidden="true">
          <svg class="icon"><use href="#${escapeHtml(fallbackIcon)}"></use></svg>
        </span>
      </div>
    `;
  }

  function bindImageFallbacks(container) {
    container.querySelectorAll(".tool-icon-img").forEach(img => {
      if (img.complete && img.naturalWidth === 0) {
        img.closest(".tool-icon-wrap")?.classList.add("is-fallback");
        return;
      }
      img.addEventListener(
        "error",
        () => {
          img.closest(".tool-icon-wrap")?.classList.add("is-fallback");
        },
        { once: true }
      );
    });
  }

  function renderStats() {
    if (els.statTotalTools) els.statTotalTools.textContent = String(state.tools.length);
    if (els.statTotalCategories) els.statTotalCategories.textContent = String(state.categories.length);
    if (els.statFreeTools) {
      const freeCount = state.tools.filter(t => t.isFree || t.isOpenSource).length;
      els.statFreeTools.textContent = String(freeCount);
    }
  }

  function renderCategories() {
    if (!els.categories) return;
    const lang = getLang();
    const ui = UI_TEXT[lang];

    const counts = new Map();
    state.tools.forEach(tool => {
      counts.set(tool.category, (counts.get(tool.category) || 0) + 1);
    });

    const allBtn = `
      <button type="button" class="cat-pill${state.category === "all" ? " active" : ""}"
        role="tab" aria-selected="${state.category === "all"}" data-category="all">
        <svg class="icon" aria-hidden="true"><use href="#i-layers"></use></svg>
        <span>${escapeHtml(ui.allCategories)}</span>
        <span class="cat-pill-count">${state.tools.length}</span>
      </button>
    `;

    const catBtns = state.categories
      .map(cat => {
        const count = counts.get(cat.id) || 0;
        const active = state.category === cat.id;
        return `
          <button type="button" class="cat-pill${active ? " active" : ""}"
            role="tab" aria-selected="${active}" data-category="${escapeHtml(cat.id)}">
            <svg class="icon" aria-hidden="true"><use href="#${escapeHtml(cat.icon || "i-layers")}"></use></svg>
            <span>${escapeHtml(getText(cat.label, lang))}</span>
            <span class="cat-pill-count">${count}</span>
          </button>
        `;
      })
      .join("");

    els.categories.innerHTML = allBtn + catBtns;

    if (els.categoryService) {
      const serviceHref = CATEGORY_SERVICE[state.category];
      if (serviceHref && state.category !== "all") {
        els.categoryService.hidden = false;
        els.categoryService.innerHTML = `
          <a class="library-category-service-link" href="${escapeHtml(serviceHref)}">
            <svg class="icon" aria-hidden="true"><use href="#i-arrow-up-right"></use></svg>
            <span>${escapeHtml(ui.categoryService)}</span>
          </a>`;
      } else {
        els.categoryService.hidden = true;
        els.categoryService.innerHTML = "";
      }
    }

    els.categories.querySelectorAll(".cat-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.category || "all";
        renderCategories();
        renderTools();
      });
    });
  }

  function renderTools() {
    if (!els.grid) return;
    const lang = getLang();
    const ui = UI_TEXT[lang];
    const items = getFilteredAndSortedTools();

    const activeCount = countActiveFilters();
    if (els.resetBtn) els.resetBtn.hidden = activeCount === 0;
    if (els.activeFiltersBadge) {
      els.activeFiltersBadge.textContent = String(activeCount);
      els.activeFiltersBadge.hidden = activeCount === 0;
    }
    if (els.resultsCount) {
      els.resultsCount.textContent = ui.resultsCount(items.length, state.tools.length);
    }

    if (items.length === 0) {
      els.grid.hidden = true;
      els.grid.innerHTML = "";
      if (els.empty) els.empty.hidden = false;
      return;
    }

    if (els.empty) els.empty.hidden = true;
    els.grid.hidden = false;

    els.grid.innerHTML = items
      .map(tool => {
        const cat = state.categoryMap.get(tool.category);
        const catLabel = cat ? getText(cat.label, lang) : tool.category;
        const catIcon = cat?.icon || "i-layers";
        const diffLabel = ui.difficulties[tool.difficulty] || tool.difficulty;
        const osBadges = (tool.os || [])
          .slice(0, 3)
          .map(os => `<span class="tool-badge tool-badge--os">${escapeHtml(OS_LABELS[os] || os)}</span>`)
          .join("");

        return `
          <article class="tool-card" data-tool-id="${escapeHtml(tool.id)}">
            <div class="tool-card-top">
              ${renderIconBlock(tool)}
              <div class="tool-head-meta">
                <div class="tool-title-row">
                  <h3 class="tool-name">${escapeHtml(tool.name)}</h3>
                </div>
                <span class="tool-category-tag">
                  <svg class="icon" aria-hidden="true"><use href="#${escapeHtml(catIcon)}"></use></svg>
                  <span>${escapeHtml(catLabel)}</span>
                </span>
              </div>
            </div>

            <p class="tool-desc">${escapeHtml(getText(tool.shortDesc, lang))}</p>

            <div class="tool-badges">
              ${osBadges}
              ${tool.isFree ? `<span class="tool-badge tool-badge--free">${escapeHtml(ui.free)}</span>` : ""}
              ${tool.isOpenSource ? `<span class="tool-badge tool-badge--oss">${escapeHtml(ui.openSource)}</span>` : ""}
              ${tool.isPortable ? `<span class="tool-badge">${escapeHtml(ui.portable)}</span>` : ""}
              ${tool.isOffline ? `<span class="tool-badge">${escapeHtml(ui.offline)}</span>` : ""}
              <span class="tool-badge tool-badge--diff-${escapeHtml(tool.difficulty)}">${escapeHtml(diffLabel)}</span>
            </div>

            <div class="tool-card-actions">
              <button type="button" class="tool-btn-details" data-open-tool="${escapeHtml(tool.id)}">
                <span>${escapeHtml(ui.detailsBtn)}</span>
              </button>
              ${
                tool.officialUrl
                  ? `<a class="tool-btn-ext" href="${escapeHtml(tool.officialUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(tool.name)} — ${escapeHtml(ui.officialBtn)}">
                      <span>${escapeHtml(ui.officialBtn)}</span>
                      <svg class="icon" aria-hidden="true"><use href="#i-arrow-up-right"></use></svg>
                    </a>`
                  : tool.downloadUrl
                  ? `<a class="tool-btn-ext" href="${escapeHtml(tool.downloadUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(tool.name)} — ${escapeHtml(ui.downloadBtn)}">
                      <span>${escapeHtml(ui.downloadBtn)}</span>
                      <svg class="icon" aria-hidden="true"><use href="#i-arrow-up-right"></use></svg>
                    </a>`
                  : ""
              }
            </div>
          </article>
        `;
      })
      .join("");

    bindImageFallbacks(els.grid);

    els.grid.querySelectorAll("[data-open-tool]").forEach(btn => {
      btn.addEventListener("click", () => {
        openModal(btn.getAttribute("data-open-tool"), btn);
      });
    });
  }

  function openModal(toolId, triggerEl = null) {
    const tool = state.tools.find(t => t.id === toolId);
    if (!tool || !els.modal || !els.modalBody) return;

    state.activeModalId = toolId;
    if (triggerEl) state.lastFocusedEl = triggerEl;

    renderModalContent(tool);
    els.modal.hidden = false;
    document.body.style.overflow = "hidden";

    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tool", toolId);
      history.replaceState(null, "", url.toString());
    } catch (_) {
      /* Ignore history errors */
    }

    window.setTimeout(() => {
      els.modalClose?.focus();
    }, 20);
  }

  function renderModalContent(tool) {
    if (!els.modalBody) return;
    const lang = getLang();
    const ui = UI_TEXT[lang];
    const cat = state.categoryMap.get(tool.category);
    const catLabel = cat ? getText(cat.label, lang) : tool.category;
    const catIcon = cat?.icon || "i-layers";

    const useCases = (tool.useCases && (tool.useCases[lang] || tool.useCases.en || tool.useCases.ar)) || [];
    const features = (tool.features && (tool.features[lang] || tool.features.en || tool.features.ar)) || [];
    const limitations = (tool.limitations && (tool.limitations[lang] || tool.limitations.en || tool.limitations.ar)) || [];
    const alternatives = tool.alternatives || [];
    const osText = (tool.os || []).map(os => OS_LABELS[os] || os).join(" · ") || "—";
    const licenseText = ui.licenses[tool.license] || tool.license;
    const diffText = ui.difficulties[tool.difficulty] || tool.difficulty;
    const langsText = (tool.languages || []).map(code => ui.langNames[code] || code.toUpperCase()).join(" · ") || "—";
    const noteText = getText(tool.note, lang);
    const gpuText = ui.gpuValues[tool.needsGPU] || "—";
    const accountText = tool.needsAccount ? ui.accountYes : ui.accountNo;
    const serviceHref = CATEGORY_SERVICE[tool.category];

    els.modalBody.innerHTML = `
      <div class="tool-modal-header">
        ${renderIconBlock(tool)}
        <div>
          <h2 class="tool-modal-title" id="toolModalTitle">${escapeHtml(tool.name)}</h2>
          <span class="tool-category-tag">
            <svg class="icon" aria-hidden="true"><use href="#${escapeHtml(catIcon)}"></use></svg>
            <span>${escapeHtml(catLabel)}</span>
          </span>
        </div>
      </div>

      <div class="tool-badges">
        ${tool.isFree ? `<span class="tool-badge tool-badge--free">${escapeHtml(ui.free)}</span>` : ""}
        ${tool.isOpenSource ? `<span class="tool-badge tool-badge--oss">${escapeHtml(ui.openSource)}</span>` : ""}
        ${tool.isPortable ? `<span class="tool-badge">${escapeHtml(ui.portable)}</span>` : ""}
        ${tool.isOffline ? `<span class="tool-badge">${escapeHtml(ui.offline)}</span>` : ""}
      </div>

      <div class="tool-modal-section">
        <p class="tool-modal-desc">${escapeHtml(getText(tool.fullDesc, lang) || getText(tool.shortDesc, lang))}</p>
      </div>

      ${
        useCases.length > 0
          ? `<div class="tool-modal-section">
              <h3>${escapeHtml(ui.useCasesTitle)}</h3>
              <ul class="tool-modal-list">
                ${useCases.map(item => `<li>${escapeHtml(item)}</li>`).join("")}
              </ul>
            </div>`
          : ""
      }
      ${
        features.length > 0
          ? `<div class="tool-modal-section">
              <h3>${escapeHtml(ui.featuresTitle)}</h3>
              <ul class="tool-modal-list">
                ${features.map(item => `<li>${escapeHtml(item)}</li>`).join("")}
              </ul>
            </div>`
          : ""
      }
      ${
        limitations.length > 0
          ? `<div class="tool-modal-section">
              <h3>${escapeHtml(ui.limitationsTitle)}</h3>
              <ul class="tool-modal-list">
                ${limitations.map(item => `<li>${escapeHtml(item)}</li>`).join("")}
              </ul>
            </div>`
          : ""
      }
      ${
        alternatives.length > 0
          ? `<div class="tool-modal-section">
              <h3>${escapeHtml(ui.alternativesTitle)}</h3>
              <div class="tool-badges">
                ${alternatives.map(item => `<span class="tool-badge">${escapeHtml(item)}</span>`).join("")}
              </div>
            </div>`
          : ""
      }

      <div class="tool-modal-section">
        <h3>${escapeHtml(ui.specsTitle)}</h3>
        <div class="tool-modal-meta-grid">
          <div class="tool-modal-meta-box">
            <span class="tool-modal-meta-label">${escapeHtml(ui.osLabel)}</span>
            <span class="tool-modal-meta-val" dir="ltr">${escapeHtml(osText)}</span>
          </div>
          <div class="tool-modal-meta-box">
            <span class="tool-modal-meta-label">${escapeHtml(ui.licenseLabel)}</span>
            <span class="tool-modal-meta-val">${escapeHtml(licenseText)}</span>
          </div>
          <div class="tool-modal-meta-box">
            <span class="tool-modal-meta-label">${escapeHtml(ui.difficultyLabel)}</span>
            <span class="tool-modal-meta-val">${escapeHtml(diffText)}</span>
          </div>
          <div class="tool-modal-meta-box">
            <span class="tool-modal-meta-label">${escapeHtml(ui.languagesLabel)}</span>
            <span class="tool-modal-meta-val">${escapeHtml(langsText)}</span>
          </div>
          ${
            tool.needsGPU
              ? `<div class="tool-modal-meta-box">
                  <span class="tool-modal-meta-label">${escapeHtml(ui.gpuLabel)}</span>
                  <span class="tool-modal-meta-val">${escapeHtml(gpuText)}</span>
                </div>`
              : ""
          }
          ${
            typeof tool.needsAccount === "boolean"
              ? `<div class="tool-modal-meta-box">
                  <span class="tool-modal-meta-label">${escapeHtml(ui.accountLabel)}</span>
                  <span class="tool-modal-meta-val">${escapeHtml(accountText)}</span>
                </div>`
              : ""
          }
          ${
            typeof tool.beginnerFriendly === "boolean"
              ? `<div class="tool-modal-meta-box">
                  <span class="tool-modal-meta-label">${escapeHtml(ui.beginnerFriendlyLabel)}</span>
                  <span class="tool-modal-meta-val">${escapeHtml(tool.beginnerFriendly ? ui.yes : ui.no)}</span>
                </div>`
              : ""
          }
          ${
            typeof tool.lowSpecFriendly === "boolean"
              ? `<div class="tool-modal-meta-box">
                  <span class="tool-modal-meta-label">${escapeHtml(ui.lowSpecFriendlyLabel)}</span>
                  <span class="tool-modal-meta-val">${escapeHtml(tool.lowSpecFriendly ? ui.yes : ui.no)}</span>
                </div>`
              : ""
          }
          ${
            tool.updatedAt
              ? `<div class="tool-modal-meta-box">
                  <span class="tool-modal-meta-label">${escapeHtml(ui.updatedLabel)}</span>
                  <span class="tool-modal-meta-val" dir="ltr">${escapeHtml(tool.updatedAt)}</span>
                </div>`
              : ""
          }
        </div>
      </div>

      ${
        tool.hardware
          ? `<div class="tool-modal-section">
              <h3>${escapeHtml(ui.hardwareTitle)}</h3>
              <p class="tool-modal-desc">${escapeHtml(getText(tool.hardware, lang))}</p>
            </div>`
          : ""
      }

      ${
        (tool.keywords || []).length > 0
          ? `<div class="tool-modal-section">
              <h3>${escapeHtml(ui.keywordsTitle)}</h3>
              <div class="tool-badges">
                ${tool.keywords.map(k => `<span class="tool-badge">${escapeHtml(k)}</span>`).join("")}
              </div>
            </div>`
          : ""
      }

      ${
        noteText
          ? `<div class="tool-modal-note">
              <strong>${escapeHtml(ui.noteTitle)}:</strong> ${escapeHtml(noteText)}
            </div>`
          : ""
      }

      <div class="tool-modal-actions">
        ${
          tool.downloadUrl
            ? `<a href="${escapeHtml(tool.downloadUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
                <span>${escapeHtml(ui.downloadBtn)}</span>
                <svg class="icon" aria-hidden="true"><use href="#i-arrow-up-right"></use></svg>
              </a>`
            : ""
        }
        ${
          tool.officialUrl
            ? `<a href="${escapeHtml(tool.officialUrl)}" target="_blank" rel="noopener noreferrer" class="btn ${tool.downloadUrl ? "btn-outline" : "btn-primary"}">
                <span>${escapeHtml(ui.officialBtn)}</span>
                <svg class="icon" aria-hidden="true"><use href="#i-arrow-up-right"></use></svg>
              </a>`
            : ""
        }
        <button type="button" class="btn btn-outline" id="modalCopyLinkBtn">
          <svg class="icon" aria-hidden="true"><use href="#i-copy"></use></svg>
          <span>${escapeHtml(ui.copyLink)}</span>
        </button>
        ${
          serviceHref
            ? `<a href="${escapeHtml(serviceHref)}" class="btn btn-outline">
                <svg class="icon" aria-hidden="true"><use href="#i-arrow-up-right"></use></svg>
                <span>${escapeHtml(ui.serviceCta)}</span>
              </a>`
            : ""
        }
        <a href="booking.html" class="btn btn-outline">${escapeHtml(ui.bookCta)}</a>
      </div>
    `;

    bindImageFallbacks(els.modalBody);

    const copyBtn = document.getElementById("modalCopyLinkBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => copyToolLink(tool.id));
    }
  }

  function closeModal() {
    if (!els.modal || els.modal.hidden) return;
    els.modal.hidden = true;
    document.body.style.overflow = "";
    state.activeModalId = null;

    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("tool");
      history.replaceState(null, "", url.toString());
    } catch (_) {
      /* Ignore history errors */
    }

    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
      state.lastFocusedEl.focus();
      state.lastFocusedEl = null;
    }
  }

  function showToast(message) {
    if (!els.toast) return;
    const msgEl = els.toast.querySelector(".toast-message");
    if (msgEl) msgEl.textContent = message;
    els.toast.classList.add("show");
    window.clearTimeout(els.toast._timer);
    els.toast._timer = window.setTimeout(() => {
      els.toast.classList.remove("show");
    }, 2600);
  }

  function copyToolLink(toolId) {
    const ui = UI_TEXT[getLang()];
    const url = new URL(window.location.href);
    url.searchParams.set("tool", toolId);
    const link = url.toString();

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(link)
        .then(() => showToast(ui.linkCopied))
        .catch(() => fallbackCopy(link, ui));
    } else {
      fallbackCopy(link, ui);
    }
  }

  function fallbackCopy(text, ui) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(ui.linkCopied);
    } catch (_) {
      showToast(ui.linkCopyFail);
    }
    document.body.removeChild(ta);
  }

  function resetAllFilters() {
    state.search = "";
    state.category = "all";
    state.os = "all";
    state.license = "all";
    state.difficulty = "all";
    Object.keys(state.flags).forEach(k => {
      state.flags[k] = false;
    });

    if (els.search) els.search.value = "";
    if (els.searchClear) els.searchClear.hidden = true;
    if (els.filterOs) els.filterOs.value = "all";
    if (els.filterLicense) els.filterLicense.value = "all";
    if (els.filterDifficulty) els.filterDifficulty.value = "all";
    els.flagChips.forEach(chip => chip.setAttribute("aria-pressed", "false"));

    renderCategories();
    renderTools();
  }

  async function loadLibraryData() {
    if (els.loading) els.loading.hidden = false;
    if (els.error) els.error.hidden = true;
    if (els.empty) els.empty.hidden = true;
    if (els.grid) els.grid.hidden = true;

    try {
      const response = await fetch(DATA_URL, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();

      state.categories = Array.isArray(data.categories) ? data.categories : [];
      state.categoryMap = new Map(state.categories.map(c => [c.id, c]));
      state.tools = (Array.isArray(data.tools) ? data.tools : []).map(tool => ({
        ...tool,
        _searchIndex: buildSearchIndex(tool)
      }));

      const params = new URLSearchParams(window.location.search);
      const query = params.get("q") || params.get("search");
      if (query) {
        state.search = query;
        if (els.search) els.search.value = query;
      }
      const categoryParam = params.get("category");
      if (categoryParam && state.categoryMap.has(categoryParam)) {
        state.category = categoryParam;
      }

      if (els.loading) els.loading.hidden = true;
      renderStats();
      renderCategories();
      renderTools();

      const deepTool = params.get("tool") || (window.location.hash ? window.location.hash.slice(1) : "");
      if (deepTool && state.tools.some(t => t.id === deepTool)) {
        openModal(deepTool);
      }
    } catch (err) {
      console.error("Failed to load tools library:", err);
      if (els.loading) els.loading.hidden = true;
      if (els.error) els.error.hidden = false;
    }
  }

  function bindEvents() {
    if (els.search) {
      els.search.addEventListener("input", e => {
        state.search = e.target.value;
        if (els.searchClear) els.searchClear.hidden = !state.search.length;
        renderTools();
      });

      window.addEventListener("keydown", e => {
        const tag = document.activeElement?.tagName;
        if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          e.preventDefault();
          els.search.focus();
          els.search.select();
        }
      });
    }

    if (els.searchClear) {
      els.searchClear.addEventListener("click", () => {
        state.search = "";
        if (els.search) {
          els.search.value = "";
          els.search.focus();
        }
        els.searchClear.hidden = true;
        renderTools();
      });
    }

    els.filterOs?.addEventListener("change", e => {
      state.os = e.target.value;
      renderTools();
    });

    els.filterLicense?.addEventListener("change", e => {
      state.license = e.target.value;
      renderTools();
    });

    els.filterDifficulty?.addEventListener("change", e => {
      state.difficulty = e.target.value;
      renderTools();
    });

    els.sort?.addEventListener("change", e => {
      state.sort = e.target.value;
      renderTools();
    });

    els.flagChips.forEach(chip => {
      chip.addEventListener("click", () => {
        const flag = chip.dataset.flag;
        if (!flag || !(flag in state.flags)) return;
        const next = !state.flags[flag];
        state.flags[flag] = next;
        chip.setAttribute("aria-pressed", String(next));
        renderTools();
      });
    });

    els.filterToggle?.addEventListener("click", () => {
      const open = els.filtersPanel.classList.toggle("is-open");
      els.filterToggle.setAttribute("aria-expanded", String(open));
    });

    els.resetBtn?.addEventListener("click", resetAllFilters);
    els.emptyResetBtn?.addEventListener("click", resetAllFilters);
    els.retryBtn?.addEventListener("click", loadLibraryData);

    els.modalClose?.addEventListener("click", closeModal);
    els.modal?.querySelectorAll("[data-modal-close]").forEach(el => {
      el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && els.modal && !els.modal.hidden) {
        closeModal();
      }
    });

    document.addEventListener("langchange", () => {
      applyPageSeo();
      renderCategories();
      renderTools();
      if (state.activeModalId) {
        const activeTool = state.tools.find(t => t.id === state.activeModalId);
        if (activeTool) renderModalContent(activeTool);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    els.statTotalTools = document.getElementById("statTotalTools");
    els.statTotalCategories = document.getElementById("statTotalCategories");
    els.statFreeTools = document.getElementById("statFreeTools");

    els.search = document.getElementById("librarySearch");
    els.searchClear = document.getElementById("librarySearchClear");
    els.sort = document.getElementById("librarySort");
    els.filterToggle = document.getElementById("libraryFilterToggle");
    els.activeFiltersBadge = document.getElementById("activeFiltersBadge");
    els.filtersPanel = document.getElementById("libraryFiltersPanel");
    els.categories = document.getElementById("libraryCategories");
    els.categoryService = document.getElementById("libraryCategoryService");

    els.filterOs = document.getElementById("filterOs");
    els.filterLicense = document.getElementById("filterLicense");
    els.filterDifficulty = document.getElementById("filterDifficulty");
    els.flagChips = document.querySelectorAll(".flag-chip");

    els.resultsCount = document.getElementById("libraryResultsCount");
    els.resetBtn = document.getElementById("libraryResetBtn");
    els.emptyResetBtn = document.getElementById("libraryEmptyResetBtn");
    els.retryBtn = document.getElementById("libraryRetryBtn");

    els.loading = document.getElementById("libraryLoading");
    els.error = document.getElementById("libraryError");
    els.empty = document.getElementById("libraryEmpty");
    els.grid = document.getElementById("libraryGrid");

    els.modal = document.getElementById("toolModal");
    els.modalBody = document.getElementById("toolModalBody");
    els.modalClose = document.getElementById("toolModalClose");
    els.toast = document.getElementById("knowledgeToast");

    bindEvents();
    applyPageSeo();
    loadLibraryData();
  });
})();
