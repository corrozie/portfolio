const root = document.documentElement;
const systemReduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const copy = JSON.parse(document.querySelector('#client-i18n')?.textContent || '{}');
root.classList.add('motion-ready');
const motionEnabled = () => root.dataset.motion === 'full';


const menu = document.querySelector('[data-menu]');
const nav = document.querySelector('#navigation');
function closeMenu() { menu?.setAttribute('aria-expanded','false'); nav?.classList.remove('is-open'); }
menu?.addEventListener('click',() => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded',String(open)); nav.classList.toggle('is-open',open);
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
},{threshold:.1,rootMargin:'0px 0px -35px 0px'}) : null;
document.querySelectorAll('[data-reveal]').forEach(element => reveal ? reveal.observe(element) : element.classList.add('is-visible'));

const previews = [...document.querySelectorAll('video[data-preview]')];
const visible = new Set();
const manual = new Set();
const individuallyPaused = new Set();
let previewsPaused = false;
function control(video) { return video.closest('.project-card')?.querySelector('[data-preview-play]'); }
function updatePreviewControl(video) {
  const button = control(video); if (!button) return;
  const playing = !video.paused;
  button.setAttribute('aria-pressed',String(playing));
  button.setAttribute('aria-label',(playing ? copy.pausePreview : copy.playPreview).replace('{title}',button.dataset.previewTitle));
}
function playPreview(video) {
  if (!video.src) { video.src = video.dataset.src; video.load(); }
  video.muted = true;
  return video.play().catch(() => {
    video.closest('.project-card').classList.add('autoplay-blocked');
    updatePreviewControl(video);
  });
}
function syncPreviews() {
  let playing = 0;
  for (const video of previews) {
    const box = video.getBoundingClientRect();
    const onScreen = box.bottom > 0 && box.top < innerHeight && box.width > 0;
    const allowed = !document.hidden && !video.closest('[hidden]') && !individuallyPaused.has(video) && ((manual.has(video) && onScreen) || (visible.has(video) && motionEnabled() && !previewsPaused && playing < 3));
    if (allowed) { playing++; if (video.paused) playPreview(video); }
    else { video.pause(); if (!onScreen) manual.delete(video); }
  }
}
const videoObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) entry.intersectionRatio >= .15 ? visible.add(entry.target) : visible.delete(entry.target);
  syncPreviews();
},{threshold:[0,.15]}) : null;
previews.forEach(video => {
  if (control(video)) control(video).hidden = false;
  video.addEventListener('playing',() => {
    video.classList.add('is-playing'); video.parentElement.classList.add('has-live-frame');
    video.closest('.project-card').classList.remove('autoplay-blocked'); updatePreviewControl(video);
  });
  video.addEventListener('pause',() => updatePreviewControl(video));
  videoObserver?.observe(video);
  control(video)?.addEventListener('click',() => {
    if (!video.paused) { individuallyPaused.add(video); manual.delete(video); video.pause(); }
    else { individuallyPaused.delete(video); manual.add(video); playPreview(video); }
  });
});
document.querySelectorAll('[data-preview-toggle]').forEach(button => button.addEventListener('click',() => {
  previewsPaused = !previewsPaused;
  if (previewsPaused) manual.clear();
  document.querySelectorAll('[data-preview-toggle]').forEach(toggle => {
    toggle.setAttribute('aria-pressed',String(previewsPaused));
    toggle.textContent = previewsPaused ? copy.previewResume : copy.previewPause;
  });
  syncPreviews();
}));
function refreshSystemMotion() {
  root.dataset.motion = systemReduced.matches ? 'reduced' : 'full';
  syncPreviews();
  dispatchEvent(new Event('portfolio:motionchange'));
}
systemReduced.addEventListener('change',refreshSystemMotion);
addEventListener('pageshow',event => { if (event.persisted) {root.dataset.intro='settled';refreshSystemMotion();} });
document.addEventListener('visibilitychange',() => {root.classList.toggle('motion-suspended',document.hidden);syncPreviews();});

const filterButtons = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('[data-category]')];
const count = document.querySelector('[data-count]');
function applyFilter(category, updateURL = true) {
  const selected = filterButtons.some(button => button.dataset.filter === category) ? category : 'All';
  filterButtons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.filter === selected)));
  let total = 0;
  cards.forEach(card => { card.hidden = selected !== 'All' && card.dataset.category !== selected; if (!card.hidden) total++; });
  if (count) {
    const form = new Intl.PluralRules(root.lang).select(total);
    count.textContent = (copy.projectsShown[form] || copy.projectsShown.other).replace('{count}',total);
  }
  if (updateURL) {
    const address = new URL(location.href);
    selected === 'All' ? address.searchParams.delete('category') : address.searchParams.set('category',selected);
    history.replaceState(null,'',address); dispatchEvent(new Event('portfolio:urlchange'));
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
  const image = dialog.querySelector('img'); image.src = button.dataset.image; image.alt = button.dataset.alt;
  dialog.querySelector('p').textContent = button.dataset.alt; dialog.showModal();
  document.body.classList.add('image-open'); dialog.querySelector('[data-close]').focus();
}));
dialog?.querySelector('[data-close]').addEventListener('click',() => dialog.close());
dialog?.addEventListener('click',event => { if (event.target === dialog) dialog.close(); });
dialog?.addEventListener('close',() => { document.body.classList.remove('image-open'); previousFocus?.focus({preventScroll:true}); });
