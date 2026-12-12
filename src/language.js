// The owner chose automatic full motion for this portfolio, including on reduced-motion systems.
// Retire the old site toggle without touching the visitor's language preference or OS settings.
(() => {
  const root = document.documentElement;
  try { localStorage.removeItem('corrozie.motion'); } catch {}
  root.dataset.motion = 'full';
  let restoringRussian = false;
  try { restoringRussian = root.lang === 'en' && localStorage.getItem('corrozie.language') === 'ru'; } catch {}
  if (root.dataset.route === '' && !restoringRussian) {
    let seen = false, sessionAvailable = false;
    try { seen = sessionStorage.getItem('corrozie.introSeen') === '1'; sessionStorage.setItem('corrozie.introSeen','1'); sessionAvailable = true; } catch {}
    const internal = !sessionAvailable && document.referrer && new URL(document.referrer).origin === location.origin;
    root.dataset.intro = !seen && !internal && root.dataset.motion === 'full' ? 'play' : 'settled';
  }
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
  // Restore a saved preference on entry. Direct case and catalog URLs keep
  // their own language, including when revisiting them from browser history.
  const navigationType = performance.getEntriesByType('navigation')[0]?.type;
  if (current === 'en' && route === '' && read() === 'ru' && navigationType !== 'back_forward') {
    location.replace(destination('ru'));
  } else if (current === 'en' && route === '404.html' && location.pathname.startsWith(base+'ru/')) {
    location.replace(destination('ru'));
  }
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
})();
