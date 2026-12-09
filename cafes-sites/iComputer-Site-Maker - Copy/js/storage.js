/**
 * iComputer Site Maker - Isolated Client Project Storage
 * Each client project is stored independently with deep-clone isolation.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ProjectStorage = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PROJECTS_KEY = 'icomputer_site_maker_projects_v1';
  const SETTINGS_KEY = 'icomputer_site_maker_settings_v1';

  const memoryFallback = {};
  function getStore() {
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        return localStorage;
      }
    } catch (_) {}
    return {
      getItem: (k) => (k in memoryFallback ? memoryFallback[k] : null),
      setItem: (k, v) => { memoryFallback[k] = String(v); },
      removeItem: (k) => { delete memoryFallback[k]; }
    };
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function slugify(text) {
    const base = String(text || 'client-site')
      .toLowerCase()
      .trim()
      .replace(/[^\w\u0600-\u06FF-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return base || 'client-site';
  }

  function generateId() {
    return 'proj_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function readAllProjectsMap() {
    const store = getStore();
    const raw = store.getItem(PROJECTS_KEY);
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function writeAllProjectsMap(map) {
    const store = getStore();
    store.setItem(PROJECTS_KEY, JSON.stringify(map));
  }

  function listProjects() {
    const map = readAllProjectsMap();
    return Object.values(map)
      .map(deepClone)
      .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
  }

  function getProject(id) {
    if (!id) return null;
    const map = readAllProjectsMap();
    return map[id] ? deepClone(map[id]) : null;
  }

  function saveProject(project) {
    const map = readAllProjectsMap();
    const now = new Date().toISOString();
    const copy = deepClone(project);
    if (!copy.id) copy.id = generateId();
    if (!copy.createdAt) copy.createdAt = now;
    copy.updatedAt = now;
    copy.slug = slugify(copy.businessName || copy.slug || copy.id);
    map[copy.id] = copy;
    writeAllProjectsMap(map);
    return deepClone(copy);
  }

  function duplicateProject(id, suffix = ' (Copy)') {
    const source = getProject(id);
    if (!source) return null;
    const now = new Date().toISOString();
    const copy = deepClone(source);
    copy.id = generateId();
    copy.businessName = (copy.businessName || 'Client Website') + suffix;
    copy.slug = slugify(copy.businessName);
    copy.createdAt = now;
    copy.updatedAt = now;
    return saveProject(copy);
  }

  function deleteProject(id) {
    const map = readAllProjectsMap();
    if (!map[id]) return false;
    delete map[id];
    writeAllProjectsMap(map);
    return true;
  }

  function exportProjectJson(id) {
    const proj = getProject(id);
    if (!proj) return null;
    return JSON.stringify({
      schema: 'icomputer-site-maker-project/v1',
      generator: 'iComputer Site Maker - iComputer Urban Tech DZ',
      exportedAt: new Date().toISOString(),
      project: proj
    }, null, 2);
  }

  function importProjectJson(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    const rawProject = parsed && parsed.project ? parsed.project : parsed;
    if (!rawProject || typeof rawProject !== 'object' || !rawProject.sections) {
      throw new Error('Invalid project JSON file');
    }
    const copy = deepClone(rawProject);
    copy.id = generateId();
    copy.createdAt = new Date().toISOString();
    copy.updatedAt = copy.createdAt;
    return saveProject(copy);
  }

  function getSettings() {
    const defaults = {
      uiLanguage: 'ar',
      agencyName: 'iComputer Urban Tech DZ',
      defaultCurrency: 'DZD',
      defaultSiteLanguage: 'ar',
      autoSave: true
    };
    try {
      const raw = getStore().getItem(SETTINGS_KEY);
      if (!raw) return defaults;
      return { ...defaults, ...JSON.parse(raw) };
    } catch (_) {
      return defaults;
    }
  }

  function saveSettings(settings) {
    const merged = { ...getSettings(), ...settings };
    getStore().setItem(SETTINGS_KEY, JSON.stringify(merged));
    return merged;
  }

  return {
    deepClone,
    slugify,
    generateId,
    listProjects,
    getProject,
    saveProject,
    duplicateProject,
    deleteProject,
    exportProjectJson,
    importProjectJson,
    getSettings,
    saveSettings
  };
}));
