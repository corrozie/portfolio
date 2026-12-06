// Resolve the motion preference before first paint. An explicit choice overrides the system.
(() => {
  let saved;
  try { saved = localStorage.getItem('corrozie.motion'); } catch {}
  document.documentElement.dataset.motion = saved === 'full' || saved === 'reduced' ? saved : (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'full');
})();

// Restore the preference before paint. Localized URLs also work without storage or JS.
(() => {
  const root = document.documentElement;
  const current = root.lang;
  const base = root.dataset.base;
  const route = root.dataset.route;
  const key = 'corrozie.language';
  const read = () => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = lang => { try { localStorage.setItem(key,lang); } catch { /* URLs remain usable. */ } };
  const destination = lang => base + (lang === 'ru' ? 'ru/' : '') + route + location.search + location.hash;
  // An explicit Russian URL is shareable. English entry URLs restore a previous RU choice.
  if(current === 'en' && (read() === 'ru' || (route === '404.html' && location.pathname.startsWith(base + 'ru/')))) location.replace(destination('ru'));
  else save(current);
  function updateLinks() {
    document.querySelectorAll('[data-language]').forEach(link => { link.href = destination(link.dataset.language); });
  }
  document.addEventListener('DOMContentLoaded',updateLinks);
  addEventListener('hashchange',updateLinks);
  addEventListener('portfolio:urlchange',updateLinks);
  document.addEventListener('click',event => {
    const link = event.target.closest?.('[data-language]');
    if(!link || event.defaultPrevented) return;
    link.href = destination(link.dataset.language);
    save(link.dataset.language);
  });
  // Back/forward cache restores a DOM without rerunning head scripts.
  addEventListener('pageshow',event => {
    const saved = read();
    if(event.persisted && (saved === 'en' || saved === 'ru') && saved !== current) location.replace(destination(saved));
  });
})();
