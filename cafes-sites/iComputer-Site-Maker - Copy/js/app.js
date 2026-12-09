/**
 * iComputer Site Maker - Main Application Controller
 * Developer: iComputer Urban Tech DZ
 */
(function () {
  'use strict';

  const state = {
    currentView: 'new-website',
    activeProject: null,
    editorTab: 'sections',
    previewMode: 'desktop',
    newDraft: null,
    settings: ProjectStorage.getSettings()
  };

  const SECTION_LABELS = {
    header: { ar: 'الرأس (Header)', fr: 'En-tête (Header)', en: 'Header' },
    hero: { ar: 'الواجهة الرئيسية (Hero)', fr: 'Bannière (Hero)', en: 'Hero' },
    about: { ar: 'من نحن (About)', fr: 'À propos (About)', en: 'About' },
    services: { ar: 'الخدمات (Services)', fr: 'Services', en: 'Services' },
    products: { ar: 'المنتجات / القائمة (Products)', fr: 'Produits / Carte', en: 'Products' },
    gallery: { ar: 'معرض الصور (Gallery)', fr: 'Galerie (Gallery)', en: 'Gallery' },
    contact: { ar: 'اتصل بنا (Contact)', fr: 'Contact', en: 'Contact' },
    footer: { ar: 'التذييل (Footer)', fr: 'Pied de page (Footer)', en: 'Footer' }
  };

  const viewContainer = document.getElementById('viewContainer');
  const topbarTitle = document.getElementById('topbarTitle');
  const activeProjectBadge = document.getElementById('activeProjectBadge');
  const btnSaveProject = document.getElementById('btnSaveProject');
  const btnQuickExport = document.getElementById('btnQuickExport');
  const toastEl = document.getElementById('toast');

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function openConfirmModal(title, message, onConfirm) {
    const modal = document.getElementById('confirmModal');
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMessage').textContent = message;
    modal.classList.add('open');

    const okBtn = document.getElementById('confirmOk');
    const cancelBtn = document.getElementById('confirmCancel');

    const cleanup = () => {
      modal.classList.remove('open');
      okBtn.onclick = null;
      cancelBtn.onclick = null;
    };
    cancelBtn.onclick = cleanup;
    okBtn.onclick = () => {
      cleanup();
      onConfirm();
    };
  }

  function applyUiDirection() {
    const uiLang = state.settings.uiLanguage || 'ar';
    document.documentElement.lang = uiLang;
    document.documentElement.dir = uiLang === 'ar' ? 'rtl' : 'ltr';
  }

  function ensureNewDraft(templateId) {
    const tpl = SiteTemplates.getIndustry(templateId || 'restaurant');
    state.newDraft = SiteTemplates.createStarterProject({
      templateId: tpl.id,
      industry: tpl.id,
      language: state.settings.defaultSiteLanguage || 'ar',
      currency: state.settings.defaultCurrency || 'DZD',
      agencyName: state.settings.agencyName || 'iComputer Urban Tech DZ'
    });
  }

  function setView(viewName) {
    state.currentView = viewName;
    document.querySelectorAll('#sidebarNav .nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    const titles = {
      'new-website': 'New Website — إنشاء موقع جديد',
      'my-projects': 'My Projects — مشاريع الزبائن',
      'templates': 'Templates — مكتبة القوالب',
      'editor': 'Website Editor — محرر الموقع',
      'live-preview': 'Live Preview — المعاينة المباشرة',
      'export': 'Export Website — تصدير الموقع',
      'settings': 'Settings — الإعدادات'
    };
    topbarTitle.textContent = titles[viewName] || viewName;

    if (state.activeProject) {
      activeProjectBadge.textContent = `المشروع النشط: ${state.activeProject.businessName}`;
      btnSaveProject.style.display = 'inline-flex';
      btnQuickExport.style.display = 'inline-flex';
    } else {
      activeProjectBadge.textContent = 'لا يوجد مشروع مفتوح حالياً';
      btnSaveProject.style.display = 'none';
      btnQuickExport.style.display = 'none';
    }

    renderCurrentView();
  }

  function saveActiveProject(silent = false) {
    if (!state.activeProject) return;
    state.activeProject = ProjectStorage.saveProject(state.activeProject);
    activeProjectBadge.textContent = `المشروع النشط: ${state.activeProject.businessName}`;
    if (!silent) showToast('تم حفظ بيانات المشروع بنجاح');
  }

  function maybeAutoSave() {
    if (state.settings.autoSave && state.activeProject && state.activeProject.id) {
      state.activeProject = ProjectStorage.saveProject(state.activeProject);
    }
  }

  function refreshLiveIframe() {
    const iframe = document.getElementById('livePreviewIframe');
    if (iframe && state.activeProject) {
      iframe.srcdoc = SiteExporter.buildPreviewHtml(state.activeProject);
    }
  }

  function renderCurrentView() {
    switch (state.currentView) {
      case 'new-website': renderNewWebsiteView(); break;
      case 'my-projects': renderProjectsView(); break;
      case 'templates': renderTemplatesView(); break;
      case 'editor': renderEditorView(); break;
      case 'live-preview': renderLivePreviewView(); break;
      case 'export': renderExportView(); break;
      case 'settings': renderSettingsView(); break;
      default: renderNewWebsiteView();
    }
  }

  // =========================================================
  // 1. NEW WEBSITE VIEW
  // =========================================================
  function renderNewWebsiteView() {
    if (!state.newDraft) ensureNewDraft('restaurant');
    const d = state.newDraft;
    const uiLang = state.settings.uiLanguage || 'ar';

    viewContainer.innerHTML = `
      <div class="panel" style="max-width:980px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px;">
          <div>
            <h3 style="margin:0;">إنشاء موقع تجاري جديد لزبون</h3>
            <small style="color:var(--muted);">كل مشروع يُحفظ بشكل مستقل تماماً عن مشاريع الزبائن الآخرين.</small>
          </div>
          <button class="btn btn-primary" id="btnCreateAndOpen">إنشاء وفتح المحرر ➔</button>
        </div>

        <div class="grid-2">
          <div class="field">
            <label>المجال والقالب (Industry & Template)</label>
            <select id="nwIndustry">
              ${SiteTemplates.INDUSTRIES.map((t) => `
                <option value="${t.id}" ${d.templateId === t.id ? 'selected' : ''}>
                  ${t.icon} ${esc(t.names[uiLang] || t.names.ar)} (${t.mvpComplete ? 'قالب كامل' : 'قالب أولي'})
                </option>
              `).join('')}
            </select>
          </div>

          <div class="field">
            <label>اسم النشاط التجاري (Business Name)</label>
            <input type="text" id="nwBusinessName" value="${esc(d.businessName)}" placeholder="مثال: مطعم الأصالة">
          </div>

          <div class="field">
            <label>لغة الموقع (Site Language)</label>
            <select id="nwLanguage">
              <option value="ar" ${d.language === 'ar' ? 'selected' : ''}>العربية (RTL)</option>
              <option value="fr" ${d.language === 'fr' ? 'selected' : ''}>Français (LTR)</option>
              <option value="en" ${d.language === 'en' ? 'selected' : ''}>English (LTR)</option>
            </select>
          </div>

          <div class="field">
            <label>العملة (Currency)</label>
            <input type="text" id="nwCurrency" value="${esc(d.currency)}" placeholder="DZD">
          </div>

          <div class="field">
            <label>رابط أو رقم WhatsApp</label>
            <input type="text" id="nwWhatsapp" value="${esc(d.whatsapp)}" placeholder="213550000000 أو https://wa.me/...">
          </div>

          <div class="field">
            <label>رقم الهاتف (Phone)</label>
            <input type="tel" id="nwPhone" value="${esc(d.contact.phone)}" placeholder="+213 ...">
          </div>

          <div class="field">
            <label>البريد الإلكتروني (Email)</label>
            <input type="email" id="nwEmail" value="${esc(d.contact.email)}" placeholder="contact@client.dz">
          </div>

          <div class="field">
            <label>العنوان (Address)</label>
            <input type="text" id="nwAddress" value="${esc(d.contact.address)}" placeholder="الجزائر العاصمة">
          </div>
        </div>

        <div class="field">
          <label>الألوان (Theme Colors)</label>
          <div class="color-row">
            <label class="color-chip"><input type="color" id="nwColorPrimary" value="${d.colors.primary}"> الأساسي</label>
            <label class="color-chip"><input type="color" id="nwColorSecondary" value="${d.colors.secondary}"> الثانوي</label>
            <label class="color-chip"><input type="color" id="nwColorAccent" value="${d.colors.accent}"> التمييز</label>
            <label class="color-chip"><input type="color" id="nwColorBg" value="${d.colors.background}"> الخلفية</label>
          </div>
        </div>

        <div class="grid-2">
          <div class="field">
            <label>رفع الشعار (Logo)</label>
            <input type="file" id="nwLogoInput" accept="image/*">
            ${d.assets.logo ? `<img src="${d.assets.logo}" class="thumb-preview">` : ''}
          </div>
          <div class="field">
            <label>صورة الواجهة الرئيسية (Hero Image)</label>
            <input type="file" id="nwHeroInput" accept="image/*">
            ${d.assets.heroImage ? `<img src="${d.assets.heroImage}" class="thumb-preview">` : ''}
          </div>
        </div>

        <div class="grid-2">
          <div class="field">
            <label>عنوان الواجهة (Hero Title)</label>
            <input type="text" id="nwHeroTitle" value="${esc(d.sections.hero.title)}">
          </div>
          <div class="field">
            <label>النص الفرعي للواجهة (Hero Subtitle)</label>
            <input type="text" id="nwHeroSubtitle" value="${esc(d.sections.hero.subtitle)}">
          </div>
        </div>

        <div class="field">
          <label>إضافة سريع لمنتج أو خدمة أولية (اختياري — يمكنك إضافة المزيد في المحرر)</label>
          <div class="grid-3">
            <input type="text" id="nwQuickItemName" placeholder="اسم الخدمة أو المنتج">
            <input type="text" id="nwQuickItemPrice" placeholder="السعر (مثال: 1500)">
            <button type="button" class="btn" id="btnNwAddQuickItem">+ إضافة للقائمة</button>
          </div>
          <div id="nwQuickItemsList" style="margin-top:8px; font-size:0.86rem; color:var(--muted);">
            الخدمات: ${d.sections.services.items.length} | المنتجات: ${d.sections.products.items.length}
          </div>
        </div>
      </div>
    `;

    const syncDraftInputs = () => {
      d.businessName = document.getElementById('nwBusinessName').value.trim() || d.businessName;
      d.language = document.getElementById('nwLanguage').value;
      d.currency = document.getElementById('nwCurrency').value.trim() || 'DZD';
      d.whatsapp = document.getElementById('nwWhatsapp').value.trim();
      d.contact.phone = document.getElementById('nwPhone').value.trim();
      d.contact.email = document.getElementById('nwEmail').value.trim();
      d.contact.address = document.getElementById('nwAddress').value.trim();
      d.colors.primary = document.getElementById('nwColorPrimary').value;
      d.colors.secondary = document.getElementById('nwColorSecondary').value;
      d.colors.accent = document.getElementById('nwColorAccent').value;
      d.colors.background = document.getElementById('nwColorBg').value;
      d.sections.hero.title = document.getElementById('nwHeroTitle').value;
      d.sections.hero.subtitle = document.getElementById('nwHeroSubtitle').value;
    };

    document.getElementById('nwIndustry').onchange = (e) => {
      const nextTpl = e.target.value;
      const bName = document.getElementById('nwBusinessName').value.trim();
      const lang = document.getElementById('nwLanguage').value;
      ensureNewDraft(nextTpl);
      if (bName && !bName.startsWith('[')) state.newDraft.businessName = bName;
      state.newDraft.language = lang;
      renderNewWebsiteView();
    };

    document.getElementById('nwLanguage').onchange = (e) => {
      const lang = e.target.value;
      const tplId = document.getElementById('nwIndustry').value;
      const bName = document.getElementById('nwBusinessName').value.trim();
      state.newDraft = SiteTemplates.createStarterProject({
        templateId: tplId,
        industry: tplId,
        language: lang,
        businessName: bName.startsWith('[') ? '' : bName,
        currency: document.getElementById('nwCurrency').value,
        agencyName: state.settings.agencyName
      });
      renderNewWebsiteView();
    };

    document.getElementById('nwLogoInput').onchange = async (e) => {
      if (e.target.files[0]) {
        syncDraftInputs();
        d.assets.logo = await readFileAsDataUrl(e.target.files[0]);
        renderNewWebsiteView();
      }
    };

    document.getElementById('nwHeroInput').onchange = async (e) => {
      if (e.target.files[0]) {
        syncDraftInputs();
        d.assets.heroImage = await readFileAsDataUrl(e.target.files[0]);
        renderNewWebsiteView();
      }
    };

    document.getElementById('btnNwAddQuickItem').onclick = () => {
      const name = document.getElementById('nwQuickItemName').value.trim();
      const price = document.getElementById('nwQuickItemPrice').value.trim();
      if (!name) return;
      d.sections.products.items.push({ name, price, category: '', description: '' });
      document.getElementById('nwQuickItemName').value = '';
      document.getElementById('nwQuickItemPrice').value = '';
      document.getElementById('nwQuickItemsList').textContent =
        `الخدمات: ${d.sections.services.items.length} | المنتجات: ${d.sections.products.items.length}`;
      showToast('تمت الإضافة إلى قائمة المنتجات');
    };

    document.getElementById('btnCreateAndOpen').onclick = () => {
      syncDraftInputs();
      const created = ProjectStorage.saveProject(d);
      state.activeProject = created;
      state.newDraft = null;
      state.editorTab = 'sections';
      showToast('تم إنشاء المشروع المستقل بنجاح');
      setView('editor');
    };
  }

  // =========================================================
  // 2. MY PROJECTS VIEW
  // =========================================================
  function renderProjectsView() {
    const projects = ProjectStorage.listProjects();

    viewContainer.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:18px;">
        <div>
          <h3 style="margin:0;">مشاريع الزبائن (${projects.length})</h3>
          <small style="color:var(--muted);">كل مشروع معزول ببياناته وصوره في ملف JSON خاص.</small>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <label class="btn" style="cursor:pointer;">
            📥 استيراد مشروع JSON
            <input type="file" id="importJsonInput" accept=".json,application/json" style="display:none;">
          </label>
          <button class="btn btn-primary" id="btnProjectsNew">➕ موقع جديد</button>
        </div>
      </div>

      ${projects.length ? `<div class="grid-3">
        ${projects.map((p) => {
          const tpl = SiteTemplates.getIndustry(p.templateId);
          return `
            <div class="panel" style="display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
              <div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                  <span class="badge">${tpl.icon} ${esc(tpl.names.ar)}</span>
                  <span class="badge badge-muted">${esc((p.language || 'ar').toUpperCase())}</span>
                </div>
                <h4 style="margin:10px 0 4px;">${esc(p.businessName)}</h4>
                <small style="color:var(--muted);">آخر تعديل: ${new Date(p.updatedAt).toLocaleString()}</small>
              </div>
              <div style="display:flex; flex-wrap:wrap; gap:6px;">
                <button class="btn btn-primary btn-sm" data-open="${p.id}">فتح وتعديل</button>
                <button class="btn btn-sm" data-dup="${p.id}">نسخ</button>
                <button class="btn btn-sm" data-json="${p.id}">JSON</button>
                <button class="btn btn-danger btn-sm" data-del="${p.id}">حذف</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>` : `
        <div class="panel" style="text-align:center; padding:40px;">
          <p style="color:var(--muted);">لا توجد مشاريع محفوظة بعد.</p>
          <button class="btn btn-primary" id="btnEmptyCreate">إنشاء أول موقع زبون</button>
        </div>
      `}
    `;

    document.getElementById('btnProjectsNew').onclick = () => setView('new-website');
    const emptyBtn = document.getElementById('btnEmptyCreate');
    if (emptyBtn) emptyBtn.onclick = () => setView('new-website');

    document.getElementById('importJsonInput').onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const imported = ProjectStorage.importProjectJson(text);
        state.activeProject = imported;
        showToast('تم استيراد المشروع بنجاح');
        renderProjectsView();
      } catch (err) {
        showToast('ملف JSON غير صالح');
      }
    };

    viewContainer.querySelectorAll('[data-open]').forEach((btn) => {
      btn.onclick = () => {
        const p = ProjectStorage.getProject(btn.dataset.open);
        if (p) {
          state.activeProject = p;
          setView('editor');
        }
      };
    });

    viewContainer.querySelectorAll('[data-dup]').forEach((btn) => {
      btn.onclick = () => {
        ProjectStorage.duplicateProject(btn.dataset.dup);
        showToast('تم إنشاء نسخة مستقلة من المشروع');
        renderProjectsView();
      };
    });

    viewContainer.querySelectorAll('[data-json]').forEach((btn) => {
      btn.onclick = () => {
        const json = ProjectStorage.exportProjectJson(btn.dataset.json);
        const p = ProjectStorage.getProject(btn.dataset.json);
        if (!json) return;
        const blob = new Blob([json], { type: 'application/json' });
        downloadBlob(blob, `${(p && p.slug) || 'project'}.json`);
      };
    });

    viewContainer.querySelectorAll('[data-del]').forEach((btn) => {
      btn.onclick = () => {
        const p = ProjectStorage.getProject(btn.dataset.del);
        openConfirmModal(
          'تأكيد حذف المشروع',
          `هل أنت متأكد من حذف مشروع "${p ? p.businessName : ''}"؟ لا يمكن التراجع عن هذه العملية.`,
          () => {
            ProjectStorage.deleteProject(btn.dataset.del);
            if (state.activeProject && state.activeProject.id === btn.dataset.del) {
              state.activeProject = null;
            }
            showToast('تم حذف المشروع');
            setView('my-projects');
          }
        );
      };
    });
  }

  // =========================================================
  // 3. TEMPLATES VIEW
  // =========================================================
  function renderTemplatesView() {
    const uiLang = state.settings.uiLanguage || 'ar';
    viewContainer.innerHTML = `
      <div style="margin-bottom:18px;">
        <h3 style="margin:0;">مكتبة القوالب التجارية (10 مجالات)</h3>
        <small style="color:var(--muted);">ثلاثة قوالب كاملة في نسخة MVP (مطعم، متجر ملابس، شركة خدمات) مع قوالب قابلة للتخصيص لباقي المجالات.</small>
      </div>
      <div class="grid-3">
        ${SiteTemplates.INDUSTRIES.map((tpl) => `
          <div class="panel" style="display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:1.7rem;">${tpl.icon}</span>
                <span class="badge ${tpl.mvpComplete ? '' : 'badge-muted'}">
                  ${tpl.mvpComplete ? 'قالب كامل MVP' : 'قالب أولي قابل للتخصيص'}
                </span>
              </div>
              <h4 style="margin:10px 0 4px;">${esc(tpl.names[uiLang] || tpl.names.ar)}</h4>
              <p style="margin:0; font-size:0.88rem; color:var(--muted);">${esc(tpl.descriptions[uiLang] || tpl.descriptions.ar)}</p>
              <div style="display:flex; gap:6px; margin-top:12px;">
                <span style="width:20px;height:20px;border-radius:50%;background:${tpl.colors.primary};border:1px solid #cbd5e1;"></span>
                <span style="width:20px;height:20px;border-radius:50%;background:${tpl.colors.secondary};border:1px solid #cbd5e1;"></span>
                <span style="width:20px;height:20px;border-radius:50%;background:${tpl.colors.accent};border:1px solid #cbd5e1;"></span>
              </div>
            </div>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-primary btn-sm" data-use-tpl="${tpl.id}">استخدام القالب</button>
              <button class="btn btn-sm" data-preview-tpl="${tpl.id}">معاينة</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    viewContainer.querySelectorAll('[data-use-tpl]').forEach((btn) => {
      btn.onclick = () => {
        ensureNewDraft(btn.dataset.useTpl);
        setView('new-website');
      };
    });

    viewContainer.querySelectorAll('[data-preview-tpl]').forEach((btn) => {
      btn.onclick = () => {
        const previewProj = SiteTemplates.createStarterProject({
          templateId: btn.dataset.previewTpl,
          industry: btn.dataset.previewTpl,
          language: state.settings.defaultSiteLanguage || 'ar'
        });
        state.activeProject = ProjectStorage.saveProject(previewProj);
        setView('live-preview');
      };
    });
  }

  // =========================================================
  // 4. EDITOR VIEW
  // =========================================================
  function renderEditorView() {
    if (!state.activeProject) {
      viewContainer.innerHTML = `
        <div class="panel" style="text-align:center; padding:40px;">
          <h3>لا يوجد مشروع مفتوح للتحرير</h3>
          <p style="color:var(--muted);">أنشئ موقعاً جديداً أو افتح مشروعاً من "My Projects".</p>
          <button class="btn btn-primary" onclick="document.querySelector('[data-view=new-website]').click()">إنشاء موقع جديد</button>
        </div>
      `;
      return;
    }

    const p = state.activeProject;
    const tabs = [
      { id: 'sections', label: 'الأقسام والترتيب' },
      { id: 'texts', label: 'النصوص والعناوين' },
      { id: 'items', label: 'الخدمات والمنتجات' },
      { id: 'brand', label: 'الشعار والألوان والصور' },
      { id: 'contact', label: 'الاتصال و WhatsApp' }
    ];

    viewContainer.innerHTML = `
      <div class="editor-workspace">
        <div class="editor-sidebar">
          <div class="editor-tabs">
            ${tabs.map((t) => `
              <button class="tab-btn ${state.editorTab === t.id ? 'active' : ''}" data-ed-tab="${t.id}">${t.label}</button>
            `).join('')}
          </div>
          <div id="editorTabBody"></div>
        </div>

        <div class="preview-pane">
          <div class="preview-toolbar">
            <strong>معاينة مباشرة (Live Preview)</strong>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-sm ${state.previewMode === 'desktop' ? 'btn-primary' : ''}" id="btnPrevDesktop">🖥️ كمبيوتر</button>
              <button class="btn btn-sm ${state.previewMode === 'mobile' ? 'btn-primary' : ''}" id="btnPrevMobile">📱 هاتف</button>
            </div>
          </div>
          <div class="preview-stage">
            <iframe id="livePreviewIframe" class="preview-iframe ${state.previewMode === 'mobile' ? 'mobile' : ''}"></iframe>
          </div>
        </div>
      </div>
    `;

    viewContainer.querySelectorAll('[data-ed-tab]').forEach((btn) => {
      btn.onclick = () => {
        state.editorTab = btn.dataset.edTab;
        renderEditorView();
      };
    });

    document.getElementById('btnPrevDesktop').onclick = () => {
      state.previewMode = 'desktop';
      document.getElementById('livePreviewIframe').classList.remove('mobile');
      renderEditorView();
    };
    document.getElementById('btnPrevMobile').onclick = () => {
      state.previewMode = 'mobile';
      document.getElementById('livePreviewIframe').classList.add('mobile');
      renderEditorView();
    };

    renderEditorTabContent(p);
    refreshLiveIframe();
  }

  function renderEditorTabContent(p) {
    const body = document.getElementById('editorTabBody');
    const uiLang = state.settings.uiLanguage || 'ar';

    if (state.editorTab === 'sections') {
      body.innerHTML = `
        <p style="font-size:0.86rem; color:var(--muted); margin-top:0;">تحكم في إظهار أو إخفاء الأقسام وترتيب ظهورها في الموقع:</p>
        ${p.sectionOrder.map((secKey, idx) => {
          const sec = p.sections[secKey] || { visible: true };
          const label = (SECTION_LABELS[secKey] && (SECTION_LABELS[secKey][uiLang] || SECTION_LABELS[secKey].ar)) || secKey;
          return `
            <div class="section-order-item">
              <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-weight:600; font-size:0.9rem;">
                <input type="checkbox" data-sec-vis="${secKey}" ${sec.visible !== false ? 'checked' : ''}>
                ${esc(label)}
              </label>
              <div class="section-order-actions">
                <button class="btn btn-sm" data-sec-up="${idx}" ${idx === 0 ? 'disabled' : ''}>▲</button>
                <button class="btn btn-sm" data-sec-down="${idx}" ${idx === p.sectionOrder.length - 1 ? 'disabled' : ''}>▼</button>
              </div>
            </div>
          `;
        }).join('')}
      `;

      body.querySelectorAll('[data-sec-vis]').forEach((cb) => {
        cb.onchange = () => {
          p.sections[cb.dataset.secVis].visible = cb.checked;
          maybeAutoSave();
          refreshLiveIframe();
        };
      });
      body.querySelectorAll('[data-sec-up]').forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.dataset.secUp);
          if (i > 0) {
            [p.sectionOrder[i - 1], p.sectionOrder[i]] = [p.sectionOrder[i], p.sectionOrder[i - 1]];
            maybeAutoSave();
            renderEditorView();
          }
        };
      });
      body.querySelectorAll('[data-sec-down]').forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.dataset.secDown);
          if (i < p.sectionOrder.length - 1) {
            [p.sectionOrder[i + 1], p.sectionOrder[i]] = [p.sectionOrder[i], p.sectionOrder[i + 1]];
            maybeAutoSave();
            renderEditorView();
          }
        };
      });
    }

    if (state.editorTab === 'texts') {
      body.innerHTML = `
        <div class="field"><label>شعار نصي في الرأس (Header Tagline)</label><input type="text" id="edHeaderTag" value="${esc(p.sections.header.tagline)}"></div>
        <div class="field"><label>عنوان الواجهة (Hero Title)</label><input type="text" id="edHeroTitle" value="${esc(p.sections.hero.title)}"></div>
        <div class="field"><label>النص الفرعي (Hero Subtitle)</label><textarea id="edHeroSub" rows="2">${esc(p.sections.hero.subtitle)}</textarea></div>
        <div class="field"><label>نص زر الدعوة (Hero CTA)</label><input type="text" id="edHeroCta" value="${esc(p.sections.hero.ctaText)}"></div>
        <div class="field"><label>عنوان قسم من نحن (About Title)</label><input type="text" id="edAboutTitle" value="${esc(p.sections.about.title)}"></div>
        <div class="field"><label>نص قسم من نحن (About Text)</label><textarea id="edAboutDesc" rows="3">${esc(p.sections.about.description)}</textarea></div>
        <div class="field"><label>عنوان قسم الخدمات</label><input type="text" id="edSrvTitle" value="${esc(p.sections.services.title)}"></div>
        <div class="field"><label>عنوان قسم المنتجات</label><input type="text" id="edProdTitle" value="${esc(p.sections.products.title)}"></div>
        <div class="field"><label>عنوان المعرض</label><input type="text" id="edGalTitle" value="${esc(p.sections.gallery.title)}"></div>
        <div class="field"><label>عنوان الاتصال</label><input type="text" id="edConTitle" value="${esc(p.sections.contact.title)}"></div>
        <div class="field"><label>ملاحظة التذييل (Footer Note)</label><input type="text" id="edFooterNote" value="${esc(p.sections.footer.note)}"></div>
      `;

      const bind = (id, fn) => {
        document.getElementById(id).oninput = (e) => {
          fn(e.target.value);
          maybeAutoSave();
          refreshLiveIframe();
        };
      };
      bind('edHeaderTag', (v) => { p.sections.header.tagline = v; });
      bind('edHeroTitle', (v) => { p.sections.hero.title = v; });
      bind('edHeroSub', (v) => { p.sections.hero.subtitle = v; });
      bind('edHeroCta', (v) => { p.sections.hero.ctaText = v; });
      bind('edAboutTitle', (v) => { p.sections.about.title = v; });
      bind('edAboutDesc', (v) => { p.sections.about.description = v; });
      bind('edSrvTitle', (v) => { p.sections.services.title = v; });
      bind('edProdTitle', (v) => { p.sections.products.title = v; });
      bind('edGalTitle', (v) => { p.sections.gallery.title = v; });
      bind('edConTitle', (v) => { p.sections.contact.title = v; });
      bind('edFooterNote', (v) => { p.sections.footer.note = v; });
    }

    if (state.editorTab === 'items') {
      const renderList = (type, list) => `
        <div style="margin-bottom:18px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <strong>${type === 'services' ? 'الخدمات (Services)' : 'المنتجات / القائمة (Products)'}</strong>
            <button class="btn btn-primary btn-sm" data-add-item="${type}">+ إضافة</button>
          </div>
          ${list.map((it, idx) => `
            <div class="item-card-edit">
              <div class="field"><input type="text" placeholder="الاسم" value="${esc(it.name)}" data-it-type="${type}" data-it-idx="${idx}" data-it-field="name"></div>
              <div class="grid-2" style="gap:8px; margin-bottom:8px;">
                <input type="text" placeholder="السعر" value="${esc(it.price || '')}" data-it-type="${type}" data-it-idx="${idx}" data-it-field="price" style="padding:7px;border:1px solid var(--border);border-radius:6px;">
                <input type="text" placeholder="التصنيف (اختياري)" value="${esc(it.category || '')}" data-it-type="${type}" data-it-idx="${idx}" data-it-field="category" style="padding:7px;border:1px solid var(--border);border-radius:6px;">
              </div>
              <div class="field" style="margin-bottom:6px;"><textarea rows="2" placeholder="الوصف" data-it-type="${type}" data-it-idx="${idx}" data-it-field="description">${esc(it.description || '')}</textarea></div>
              <button class="btn btn-danger btn-sm" data-del-item="${type}:${idx}">حذف</button>
            </div>
          `).join('')}
        </div>
      `;

      body.innerHTML =
        renderList('services', p.sections.services.items) +
        renderList('products', p.sections.products.items);

      body.querySelectorAll('[data-add-item]').forEach((btn) => {
        btn.onclick = () => {
          const t = btn.dataset.addItem;
          p.sections[t].items.push({ name: 'عنصر جديد', price: '', category: '', description: '' });
          maybeAutoSave();
          renderEditorTabContent(p);
          refreshLiveIframe();
        };
      });
      body.querySelectorAll('[data-del-item]').forEach((btn) => {
        btn.onclick = () => {
          const [t, i] = btn.dataset.delItem.split(':');
          p.sections[t].items.splice(Number(i), 1);
          maybeAutoSave();
          renderEditorTabContent(p);
          refreshLiveIframe();
        };
      });
      body.querySelectorAll('[data-it-field]').forEach((el) => {
        el.oninput = () => {
          const t = el.dataset.itType;
          const idx = Number(el.dataset.itIdx);
          p.sections[t].items[idx][el.dataset.itField] = el.value;
          maybeAutoSave();
          refreshLiveIframe();
        };
      });
    }

    if (state.editorTab === 'brand') {
      body.innerHTML = `
        <div class="field"><label>اسم النشاط التجاري</label><input type="text" id="edBizName" value="${esc(p.businessName)}"></div>
        <div class="grid-2">
          <div class="field">
            <label>اللغة</label>
            <select id="edLang">
              <option value="ar" ${p.language === 'ar' ? 'selected' : ''}>العربية (RTL)</option>
              <option value="fr" ${p.language === 'fr' ? 'selected' : ''}>Français (LTR)</option>
              <option value="en" ${p.language === 'en' ? 'selected' : ''}>English (LTR)</option>
            </select>
          </div>
          <div class="field"><label>العملة</label><input type="text" id="edCurrency" value="${esc(p.currency)}"></div>
        </div>
        <div class="field">
          <label>الألوان</label>
          <div class="color-row">
            <label class="color-chip"><input type="color" id="edC1" value="${p.colors.primary}"> الأساسي</label>
            <label class="color-chip"><input type="color" id="edC2" value="${p.colors.secondary}"> الثانوي</label>
            <label class="color-chip"><input type="color" id="edC3" value="${p.colors.accent}"> التمييز</label>
            <label class="color-chip"><input type="color" id="edC4" value="${p.colors.background}"> الخلفية</label>
          </div>
        </div>
        <div class="field">
          <label>الشعار (Logo)</label>
          <input type="file" id="edLogoFile" accept="image/*">
          ${p.assets.logo ? `<img src="${p.assets.logo}" class="thumb-preview">` : ''}
        </div>
        <div class="field">
          <label>صورة الواجهة (Hero Image)</label>
          <input type="file" id="edHeroFile" accept="image/*">
          ${p.assets.heroImage ? `<img src="${p.assets.heroImage}" class="thumb-preview">` : ''}
        </div>
        <div class="field">
          <label>صورة قسم من نحن (About Image)</label>
          <input type="file" id="edAboutFile" accept="image/*">
          ${p.assets.aboutImage ? `<img src="${p.assets.aboutImage}" class="thumb-preview">` : ''}
        </div>
        <div class="field">
          <label>صور المعرض (Gallery Images)</label>
          <input type="file" id="edGalleryFiles" accept="image/*" multiple>
          <div class="gallery-thumbs">
            ${(p.assets.gallery || []).map((src, idx) => `
              <div class="gallery-thumb-wrap">
                <img src="${src}">
                <button type="button" data-rm-gal="${idx}">×</button>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      document.getElementById('edBizName').oninput = (e) => {
        p.businessName = e.target.value;
        activeProjectBadge.textContent = `المشروع النشط: ${p.businessName}`;
        maybeAutoSave();
        refreshLiveIframe();
      };
      document.getElementById('edLang').onchange = (e) => {
        p.language = e.target.value;
        maybeAutoSave();
        refreshLiveIframe();
      };
      document.getElementById('edCurrency').oninput = (e) => {
        p.currency = e.target.value;
        maybeAutoSave();
        refreshLiveIframe();
      };
      const bindColor = (id, key) => {
        document.getElementById(id).oninput = (e) => {
          p.colors[key] = e.target.value;
          maybeAutoSave();
          refreshLiveIframe();
        };
      };
      bindColor('edC1', 'primary');
      bindColor('edC2', 'secondary');
      bindColor('edC3', 'accent');
      bindColor('edC4', 'background');

      document.getElementById('edLogoFile').onchange = async (e) => {
        if (e.target.files[0]) {
          p.assets.logo = await readFileAsDataUrl(e.target.files[0]);
          maybeAutoSave();
          renderEditorTabContent(p);
          refreshLiveIframe();
        }
      };
      document.getElementById('edHeroFile').onchange = async (e) => {
        if (e.target.files[0]) {
          p.assets.heroImage = await readFileAsDataUrl(e.target.files[0]);
          maybeAutoSave();
          renderEditorTabContent(p);
          refreshLiveIframe();
        }
      };
      document.getElementById('edAboutFile').onchange = async (e) => {
        if (e.target.files[0]) {
          p.assets.aboutImage = await readFileAsDataUrl(e.target.files[0]);
          maybeAutoSave();
          renderEditorTabContent(p);
          refreshLiveIframe();
        }
      };
      document.getElementById('edGalleryFiles').onchange = async (e) => {
        for (const f of e.target.files) {
          const url = await readFileAsDataUrl(f);
          p.assets.gallery.push(url);
        }
        maybeAutoSave();
        renderEditorTabContent(p);
        refreshLiveIframe();
      };
      body.querySelectorAll('[data-rm-gal]').forEach((btn) => {
        btn.onclick = () => {
          p.assets.gallery.splice(Number(btn.dataset.rmGal), 1);
          maybeAutoSave();
          renderEditorTabContent(p);
          refreshLiveIframe();
        };
      });
    }

    if (state.editorTab === 'contact') {
      body.innerHTML = `
        <div class="field"><label>رابط أو رقم WhatsApp</label><input type="text" id="edWa" value="${esc(p.whatsapp)}"></div>
        <div class="field"><label>رقم الهاتف</label><input type="tel" id="edPhone" value="${esc(p.contact.phone)}"></div>
        <div class="field"><label>البريد الإلكتروني</label><input type="email" id="edEmail" value="${esc(p.contact.email)}"></div>
        <div class="field"><label>العنوان</label><input type="text" id="edAddr" value="${esc(p.contact.address)}"></div>
        <div class="field"><label>أوقات العمل</label><input type="text" id="edHours" value="${esc(p.contact.hours)}" placeholder="السبت - الخميس: 09:00 - 20:00"></div>
      `;
      const bindCt = (id, fn) => {
        document.getElementById(id).oninput = (e) => {
          fn(e.target.value);
          maybeAutoSave();
          refreshLiveIframe();
        };
      };
      bindCt('edWa', (v) => { p.whatsapp = v; });
      bindCt('edPhone', (v) => { p.contact.phone = v; });
      bindCt('edEmail', (v) => { p.contact.email = v; });
      bindCt('edAddr', (v) => { p.contact.address = v; });
      bindCt('edHours', (v) => { p.contact.hours = v; });
    }
  }

  // =========================================================
  // 5. LIVE PREVIEW VIEW
  // =========================================================
  function renderLivePreviewView() {
    if (!state.activeProject) {
      viewContainer.innerHTML = `<div class="panel" style="text-align:center;padding:40px;">افتح مشروعاً أولاً لعرض المعاينة المباشرة.</div>`;
      return;
    }

    viewContainer.innerHTML = `
      <div class="preview-pane">
        <div class="preview-toolbar">
          <div>
            <strong>${esc(state.activeProject.businessName)}</strong>
            <span class="badge" style="margin-inline-start:8px;">${esc((state.activeProject.language || 'ar').toUpperCase())}</span>
          </div>
          <div style="display:flex; gap:8px;">
            <button class="btn btn-sm ${state.previewMode === 'desktop' ? 'btn-primary' : ''}" id="lpDesktop">🖥️ كمبيوتر</button>
            <button class="btn btn-sm ${state.previewMode === 'mobile' ? 'btn-primary' : ''}" id="lpMobile">📱 هاتف</button>
            <button class="btn btn-sm" id="lpBackEditor">✏️ العودة للمحرر</button>
          </div>
        </div>
        <div class="preview-stage">
          <iframe id="livePreviewIframe" class="preview-iframe ${state.previewMode === 'mobile' ? 'mobile' : ''}"></iframe>
        </div>
      </div>
    `;

    document.getElementById('lpDesktop').onclick = () => {
      state.previewMode = 'desktop';
      renderLivePreviewView();
    };
    document.getElementById('lpMobile').onclick = () => {
      state.previewMode = 'mobile';
      renderLivePreviewView();
    };
    document.getElementById('lpBackEditor').onclick = () => setView('editor');
    refreshLiveIframe();
  }

  // =========================================================
  // 6. EXPORT WEBSITE VIEW
  // =========================================================
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function exportActiveAsZip() {
    if (!state.activeProject) return;
    const pkg = SiteExporter.buildExportZip(state.activeProject);
    const filename = `${state.activeProject.slug || 'client-website'}-website.zip`;
    downloadBlob(pkg.buildBlob(), filename);
    showToast(`تم تصدير ${filename}`);
  }

  async function exportActiveToLocalFolder() {
    if (!state.activeProject || !window.showDirectoryPicker) {
      showToast('المتصفح لا يدعم الكتابة المباشرة للمجلد، استخدم تصدير ZIP.');
      return;
    }
    try {
      const rootDir = await window.showDirectoryPicker({ mode: 'readwrite' });
      const siteDir = await rootDir.getDirectoryHandle(state.activeProject.slug || 'client-website', { create: true });
      const files = SiteExporter.generateExportPackage(state.activeProject);

      for (const f of files) {
        const parts = f.path.split('/');
        let curr = siteDir;
        for (let i = 0; i < parts.length - 1; i++) {
          curr = await curr.getDirectoryHandle(parts[i], { create: true });
        }
        const fh = await curr.getFileHandle(parts[parts.length - 1], { create: true });
        const writable = await fh.createWritable();
        await writable.write(f.content);
        await writable.close();
      }
      showToast('تم إنشاء مجلد الموقع المستقل على جهازك بنجاح!');
    } catch (err) {
      if (err && err.name !== 'AbortError') {
        showToast('تعذر الحفظ في المجلد، استخدم تصدير ZIP.');
      }
    }
  }

  function renderExportView() {
    if (!state.activeProject) {
      viewContainer.innerHTML = `<div class="panel" style="text-align:center;padding:40px;">افتح مشروعاً أولاً لتصديره كموقع مستقل.</div>`;
      return;
    }

    const pkgFiles = SiteExporter.generateExportPackage(state.activeProject);

    viewContainer.innerHTML = `
      <div class="panel" style="max-width:860px;">
        <h3 style="margin-top:0;">تصدير الموقع المستقل: ${esc(state.activeProject.businessName)}</h3>
        <p style="color:var(--muted);">الموقع المُصدَّر يعمل بشكل مستقل تماماً عن البرنامج، وجاهز للرفع مباشرة على Netlify أو أي استضافة.</p>

        <div style="display:flex; flex-wrap:wrap; gap:10px; margin:18px 0;">
          <button class="btn btn-primary" id="btnExportZipMain">📦 تصدير حزمة ZIP جاهزة للنشر</button>
          <button class="btn btn-success" id="btnExportFolderMain">📂 حفظ كمجلد محلي (Chrome/Edge)</button>
          <button class="btn" id="btnExportProjJson">📄 نسخ احتياطي للمشروع (JSON)</button>
        </div>

        <h4 style="margin-bottom:8px;">محتويات الحزمة المُصدّرة (${pkgFiles.length} ملفات):</h4>
        <div style="background:#0f172a; color:#e2e8f0; padding:14px; border-radius:10px; font-family:monospace; font-size:0.86rem; line-height:1.7;">
          ${pkgFiles.map((f) => `<div>📄 ${esc(f.path)}</div>`).join('')}
        </div>
      </div>
    `;

    document.getElementById('btnExportZipMain').onclick = exportActiveAsZip;
    document.getElementById('btnExportFolderMain').onclick = exportActiveToLocalFolder;
    document.getElementById('btnExportProjJson').onclick = () => {
      saveActiveProject(true);
      const json = ProjectStorage.exportProjectJson(state.activeProject.id);
      downloadBlob(new Blob([json], { type: 'application/json' }), `${state.activeProject.slug || 'project'}.json`);
    };
  }

  // =========================================================
  // 7. SETTINGS VIEW
  // =========================================================
  function renderSettingsView() {
    const s = state.settings;
    viewContainer.innerHTML = `
      <div class="panel" style="max-width:640px;">
        <h3 style="margin-top:0;">إعدادات البرنامج (Settings)</h3>
        <div class="field">
          <label>اسم المطور / الوكالة (Agency Name)</label>
          <input type="text" id="setAgency" value="${esc(s.agencyName)}">
        </div>
        <div class="field">
          <label>لغة واجهة البرنامج (UI Language)</label>
          <select id="setUiLang">
            <option value="ar" ${s.uiLanguage === 'ar' ? 'selected' : ''}>العربية (RTL)</option>
            <option value="fr" ${s.uiLanguage === 'fr' ? 'selected' : ''}>Français (LTR)</option>
            <option value="en" ${s.uiLanguage === 'en' ? 'selected' : ''}>English (LTR)</option>
          </select>
        </div>
        <div class="field">
          <label>اللغة الافتراضية للمواقع الجديدة</label>
          <select id="setSiteLang">
            <option value="ar" ${s.defaultSiteLanguage === 'ar' ? 'selected' : ''}>العربية (RTL)</option>
            <option value="fr" ${s.defaultSiteLanguage === 'fr' ? 'selected' : ''}>Français (LTR)</option>
            <option value="en" ${s.defaultSiteLanguage === 'en' ? 'selected' : ''}>English (LTR)</option>
          </select>
        </div>
        <div class="field">
          <label>العملة الافتراضية</label>
          <input type="text" id="setCurrency" value="${esc(s.defaultCurrency)}">
        </div>
        <div class="field">
          <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
            <input type="checkbox" id="setAutoSave" ${s.autoSave ? 'checked' : ''}>
            حفظ التعديلات تلقائياً أثناء التحرير
          </label>
        </div>
        <button class="btn btn-primary" id="btnSaveSettings">حفظ الإعدادات</button>
      </div>
    `;

    document.getElementById('btnSaveSettings').onclick = () => {
      state.settings = ProjectStorage.saveSettings({
        agencyName: document.getElementById('setAgency').value.trim() || 'iComputer Urban Tech DZ',
        uiLanguage: document.getElementById('setUiLang').value,
        defaultSiteLanguage: document.getElementById('setSiteLang').value,
        defaultCurrency: document.getElementById('setCurrency').value.trim() || 'DZD',
        autoSave: document.getElementById('setAutoSave').checked
      });
      applyUiDirection();
      showToast('تم حفظ الإعدادات');
      renderSettingsView();
    };
  }

  // Navigation Wiring
  document.querySelectorAll('#sidebarNav .nav-btn').forEach((btn) => {
    btn.onclick = () => setView(btn.dataset.view);
  });
  btnSaveProject.onclick = () => saveActiveProject(false);
  btnQuickExport.onclick = exportActiveAsZip;

  // Initialize
  applyUiDirection();
  setView('new-website');
})();
