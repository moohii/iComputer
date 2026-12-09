/**
 * iComputer Urban Tech DZ — future articles scaffold.
 * Reads data/articles.json and renders planned/published article cards.
 * Planned cards are not links, so the library never publishes thin empty pages.
 */
(() => {
  const DATA_URL = "data/articles.json";

  const UI = {
    ar: {
      planned: "قريباً",
      read: "قراءة المقال",
      minutes: "دقائق قراءة",
      service: "الخدمة المرتبطة",
      empty: "لا توجد مقالات منشورة بعد."
    },
    fr: {
      planned: "Bientôt",
      read: "Lire l'article",
      minutes: "min de lecture",
      service: "Service associé",
      empty: "Aucun article publié pour le moment."
    },
    en: {
      planned: "Coming soon",
      read: "Read article",
      minutes: "min read",
      service: "Related service",
      empty: "No published articles yet."
    }
  };

  let articles = [];
  let container = null;

  function getLang() {
    const lang = document.documentElement.lang;
    return UI[lang] ? lang : "ar";
  }

  function getText(obj, lang) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] || obj.en || obj.fr || obj.ar || "";
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function render() {
    if (!container) return;
    const lang = getLang();
    const ui = UI[lang];

    if (!articles.length) {
      container.innerHTML = `<p class="library-articles-empty">${escapeHtml(ui.empty)}</p>`;
      return;
    }

    container.innerHTML = articles
      .map(article => {
        const title = getText(article.title, lang);
        const excerpt = getText(article.excerpt, lang);
        const category = getText(article.categoryLabel, lang);
        const published = article.status === "published";
        const href = article.url || (published ? `articles/${article.slug}.html` : "");
        const statusLabel = published ? "" : ui.planned;
        const reading = article.readingTime ? `${article.readingTime} ${ui.minutes}` : "";

        return `
          <article class="library-article-card${published ? " is-published" : ""}">
            <div class="library-article-top">
              ${category ? `<span class="library-article-cat">${escapeHtml(category)}</span>` : ""}
              ${statusLabel ? `<span class="library-article-status">${escapeHtml(statusLabel)}</span>` : ""}
            </div>
            <h3 class="library-article-title">${escapeHtml(title)}</h3>
            <p class="library-article-excerpt">${escapeHtml(excerpt)}</p>
            <div class="library-article-foot">
              ${reading ? `<span class="library-article-time">${escapeHtml(reading)}</span>` : ""}
              ${
                published && href
                  ? `<a class="library-article-link" href="${escapeHtml(href)}">${escapeHtml(ui.read)}</a>`
                  : article.relatedService
                  ? `<a class="library-article-link" href="${escapeHtml(article.relatedService)}">${escapeHtml(ui.service)}</a>`
                  : ""
              }
            </div>
          </article>
        `;
      })
      .join("");
  }

  async function load() {
    container = document.getElementById("libraryArticles");
    if (!container) return;

    try {
      const response = await fetch(DATA_URL, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      articles = Array.isArray(data.articles) ? data.articles : [];
      render();
    } catch (error) {
      console.error("Failed to load articles:", error);
      const section = container.closest(".library-articles");
      if (section) section.hidden = true;
    }
  }

  document.addEventListener("DOMContentLoaded", load);
  document.addEventListener("langchange", render);
})();
