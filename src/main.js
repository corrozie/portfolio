const reduced = matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.add('motion-ready');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const copy = JSON.parse(document.querySelector('#client-i18n')?.textContent || '{}');
const menu = document.querySelector('[data-menu]');
const nav = document.querySelector('#navigation');
function closeMenu() { menu?.setAttribute('aria-expanded','false'); nav?.classList.remove('is-open'); }
menu?.addEventListener('click',() => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('is-open',open);
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click',closeMenu));
document.addEventListener('click',event => { if (!event.target.closest('.header')) closeMenu(); });
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); }
});

const reveal = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
    entry.target.classList.add('is-visible'); reveal.unobserve(entry.target);
  }
},{threshold:.06,rootMargin:'0px 0px 20px 0px'}) : null;
document.querySelectorAll('[data-reveal]').forEach(element => reveal ? reveal.observe(element) : element.classList.add('is-visible'));

const hero = document.querySelector('.hero');
let pointerFrame = 0;
hero?.addEventListener('pointermove',event => {
  if (reduced.matches || !finePointer.matches || pointerFrame) return;
  pointerFrame = requestAnimationFrame(() => {
    const box = hero.getBoundingClientRect();
    hero.style.setProperty('--px',((event.clientX - box.left) / box.width - .5) * 28 + 'px');
    hero.style.setProperty('--py',((event.clientY - box.top) / box.height - .5) * 22 + 'px');
    pointerFrame = 0;
  });
});
hero?.addEventListener('pointerleave',() => { hero.style.setProperty('--px','0px'); hero.style.setProperty('--py','0px'); });
let scrollFrame = 0;
function parallax() {
  if (!hero || reduced.matches || scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    const box = hero.getBoundingClientRect();
    if (box.bottom > 0) hero.style.setProperty('--scroll',Math.max(0,-box.top) * .12 + 'px');
    scrollFrame = 0;
  });
}
if (hero) addEventListener('scroll',parallax,{passive:true});

// Only visible previews decode/play. Full films keep native controls and are never autoplayed.
const previews = [...document.querySelectorAll('video[data-preview]')];
const visible = new Set();
let previewsPaused = false;
function syncPreviews() {
  let playing = 0;
  for (const video of previews) {
    const allowed = !previewsPaused && !reduced.matches && !document.hidden && visible.has(video) && !video.closest('[hidden]') && playing < 3;
    if (allowed) {
      playing++;
      if (!video.src) { video.src = video.dataset.src; video.load(); }
      video.muted = true;
      video.play().catch(() => { /* The poster remains available if autoplay is blocked. */ });
    } else video.pause();
  }
}
const videoObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target);
  syncPreviews();
},{threshold:.15}) : null;
previews.forEach(video => {
  video.addEventListener('playing',() => { video.classList.add('is-playing'); video.parentElement.classList.add('has-live-frame'); });
  videoObserver?.observe(video);
});
document.querySelectorAll('[data-preview-toggle]').forEach(button => button.addEventListener('click',() => {
  previewsPaused = !previewsPaused;
  document.querySelectorAll('[data-preview-toggle]').forEach(toggle => {
    toggle.setAttribute('aria-pressed',String(previewsPaused));
    toggle.textContent = previewsPaused ? copy.previewResume : copy.previewPause;
  });
  syncPreviews();
}));
document.addEventListener('visibilitychange',syncPreviews);
reduced.addEventListener('change',() => { syncPreviews(); if (hero) {hero.style.setProperty('--px','0px');hero.style.setProperty('--py','0px');hero.style.setProperty('--scroll','0px');} });

const filterButtons = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('[data-category]')];
const count = document.querySelector('[data-count]');
function applyFilter(category, updateURL = true) {
  const selected = filterButtons.some(button => button.dataset.filter === category) ? category : 'All';
  filterButtons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.filter === selected)));
  let total = 0;
  cards.forEach(card => { card.hidden = selected !== 'All' && card.dataset.category !== selected; if (!card.hidden) total++; });
  if (count) {
    const form = new Intl.PluralRules(document.documentElement.lang).select(total);
    count.textContent = (copy.projectsShown[form] || copy.projectsShown.other).replace('{count}',total);
  }
  if (updateURL) {
    const address = new URL(location.href);
    selected === 'All' ? address.searchParams.delete('category') : address.searchParams.set('category',selected);
    history.replaceState(null,'',address);
    dispatchEvent(new Event('portfolio:urlchange'));
  }
  syncPreviews();
}
if (filterButtons.length) {
  applyFilter(new URL(location.href).searchParams.get('category'),false);
  filterButtons.forEach(button => button.addEventListener('click',() => applyFilter(button.dataset.filter)));
  addEventListener('popstate',() => applyFilter(new URL(location.href).searchParams.get('category'),false));
}

const dialog = document.querySelector('.lightbox');
let previousFocus;
document.querySelectorAll('[data-image]').forEach(button => button.addEventListener('click',() => {
  previousFocus = button;
  const image = dialog.querySelector('img');
  image.src = button.dataset.image;
  image.alt = button.dataset.alt;
  dialog.querySelector('p').textContent = button.dataset.alt;
  dialog.showModal();
  document.body.classList.add('image-open');
  dialog.querySelector('[data-close]').focus();
}));
dialog?.querySelector('[data-close]').addEventListener('click',() => dialog.close());
dialog?.addEventListener('click',event => { if (event.target === dialog) dialog.close(); });
dialog?.addEventListener('close',() => { document.body.classList.remove('image-open'); previousFocus?.focus({preventScroll:true}); });
