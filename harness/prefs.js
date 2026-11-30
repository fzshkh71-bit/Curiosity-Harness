'use strict';
/* Reading comfort. Stored on this device only. Applied as attributes on <html> so the stylesheet does the rest. */
const Prefs = (() => {
  const KEY = 'ch3-prefs', D = { size: 'm', lh: 'normal', font: 'default', theme: 'auto', contrast: 'normal' };
  const p = Object.assign({}, D);
  try { Object.assign(p, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  function apply() {
    if (typeof document === 'undefined') return; const r = document.documentElement;
    r.dataset.size = p.size; r.dataset.lh = p.lh; r.dataset.font = p.font; r.dataset.contrast = p.contrast;
    if (p.theme === 'auto') delete r.dataset.theme; else r.dataset.theme = p.theme;
    const dark = p.theme === 'dark' || (p.theme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    r.dataset.mode = dark ? 'dark' : 'light';
    const m = document.getElementById('mode'); if (m) { m.setAttribute('aria-checked', dark ? 'true' : 'false'); m.setAttribute('aria-label', dark ? 'Dark mode is on. Switch to light' : 'Light mode is on. Switch to dark'); }
  }
  function set(k, v) { if (!(k in D)) return; p[k] = v; try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} apply(); }
  apply();
  if (typeof window !== 'undefined' && window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', apply);
  return { get: k => p[k], set, apply };
})();
if (typeof module !== 'undefined') module.exports = { Prefs };
