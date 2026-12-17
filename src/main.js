const root = document.documentElement;
const copy = JSON.parse(document.querySelector('#client-i18n')?.textContent || '{}');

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

// Trim unused line space so the longest line reaches the grid edge.
// The paragraph stays left-aligned, including when it stacks below the title.
const summary = document.querySelector('.catalog-header > p, .case-title-row > p');
if (summary) {
  const range = document.createRange();
  range.selectNodeContents(summary);
  let frame;
  function fitSummary() {
    summary.style.removeProperty('--summary-width');
    if (getComputedStyle(summary.parentElement).display === 'block') return;
    const width = Math.max(0, ...Array.from(range.getClientRects(), line => line.width));
    if (width) summary.style.setProperty('--summary-width', Math.ceil(width) + 'px');
  }
  document.fonts.ready.then(fitSummary);
  addEventListener('resize', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(fitSummary);
  });
}

function wantsFullScrollMotion() {
  const preference = new URLSearchParams(location.search).get('motion');
  const key = 'corrozie.scrollMotion';
  try {
    if (preference === 'on') localStorage.setItem(key,'on');
    if (preference === 'system') localStorage.removeItem(key);
    if (preference !== 'on' && preference !== 'system') return localStorage.getItem(key) === 'on';
  } catch {
    // The opt-in URL also works when storage is unavailable.
  }
  return preference === 'on';
}

function setupScrollReveal() {
  const home = root.dataset.route === '';
  const fullMotion = home && wantsFullScrollMotion();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window) || (home && reduced.matches && !fullMotion)) return;

  const pending = new Set(document.querySelectorAll('[data-reveal]'));
  const mobile = matchMedia('(max-width:760px)');
  let observer;
  let inset;

  function show(element, animate) {
    if (!pending.delete(element)) return;
    observer?.unobserve(element);
    if (animate && home && !mobile.matches && element.matches('.project-card')) {
      let delay = 0;
      for (let card = element.previousElementSibling; card?.offsetTop === element.offsetTop; card = card.previousElementSibling) {
        delay += 85;
      }
      element.style.setProperty('--reveal-delay', `${delay}ms`);
    }
    element.classList.add('is-visible');
    if (animate) element.classList.add('is-entering');
  }

  function observe() {
    // Pixel margins keep the entrance line tied to height, including on phones.
    const nextInset = home ? Math.round(innerHeight * .18) : 24;
    if (inset === nextInset) return;
    inset = nextInset;
    observer?.disconnect();
    observer = new IntersectionObserver((entries, source) => {
      if (source !== observer) return;
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting || !pending.has(target)) continue;
        source.unobserve(target);
        const image = target.matches('.practice-collage') && target.querySelector('img');
        if (image?.decode) {
          image.decode().catch(() => {}).then(() => show(target, true));
        } else {
          show(target, true);
        }
      }
    }, {rootMargin:`0px 0px -${inset}px 0px`});
    for (const element of pending) observer.observe(element);
  }

  function showViewport(top) {
    for (const element of document.querySelectorAll('[data-reveal]:where(:not(.is-visible),.is-entering)')) {
      const box = element.getBoundingClientRect();
      if (box.bottom <= top || box.top >= top + innerHeight) continue;
      show(element, false);
      element.classList.remove('is-entering');
    }
  }

  function showAnchor() {
    // The browser may not set :target until fonts load and the fragment scroll runs.
    let id = location.hash.slice(1);
    if (!id) return;
    try { id = decodeURIComponent(id); } catch {}
    const target = document.getElementById(id);
    if (target) {
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      showViewport(target.getBoundingClientRect().top - margin);
    }
  }

  function disable() {
    observer?.disconnect();
    pending.clear();
    root.classList.remove('motion-ready');
  }

  if (home) {
    addEventListener('error',disable);
    addEventListener('unhandledrejection',disable);
    addEventListener('hashchange',showAnchor);
    addEventListener('pageshow',showAnchor);
    addEventListener('resize',() => {
      if (pending.size) observe();
    },{passive:true});
    reduced.addEventListener('change',event => {
      if (event.matches && !fullMotion) disable();
    });
    showViewport(0);
    showAnchor();
  }

  document.addEventListener('focusin',event => {
    const target = event.target.closest('[data-reveal]');
    if (!target) return;
    show(target, false);
    target.classList.remove('is-entering');
  });
  document.addEventListener('animationend',event => {
    if (event.animationName === 'scroll-entrance') event.target.classList.remove('is-entering');
  });
  observe();
  if (fullMotion) root.dataset.scrollMotion = 'full';
  root.classList.add('motion-ready');
}
setupScrollReveal();

const previews = [...document.querySelectorAll('video[data-preview]')];
const homePage = Boolean(document.querySelector('.home-main'));
const blockedPreviews = new WeakSet();
let previewFrame = 0;
let manualPreview;
let manualScrollY = 0;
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
  return video.play().catch(error => {
    if (error.name === 'AbortError') return;
    blockedPreviews.add(video);
    video.closest('.project-card').classList.add('autoplay-blocked');
    updatePreviewControl(video);
  });
}
function syncPreviews() {
  const view = video => {
    if (!video.isConnected) return {fraction:0,distance:Infinity};
    const rect = video.getBoundingClientRect();
    const seen = Math.max(0,Math.min(innerHeight,rect.bottom)-Math.max(0,rect.top));
    const fraction = rect.width && rect.height ? seen/rect.height : 0;
    return {fraction,distance:Math.abs(rect.top + rect.height/2 - innerHeight/2)};
  };
  const changedSection = homePage && Math.abs(scrollY-manualScrollY) > innerHeight*.15;
  if (manualPreview && (!view(manualPreview).fraction || changedSection)) manualPreview = null;
  const active = [];
  if (!document.hidden && !previewsPaused) {
    if (manualPreview) active.push(manualPreview);
    const candidates = [];
    for (const video of previews) {
      if (video === manualPreview || individuallyPaused.has(video) || blockedPreviews.has(video)) continue;
      const {fraction,distance} = view(video);
      if (fraction < .15) continue;
      candidates.push({video,score:fraction-distance/innerHeight*.1});
    }
    candidates.sort((a,b)=>b.score-a.score);
    const filmRow = candidates.some(({video}) => video.closest('.work-grid--films')) ||
      document.querySelector('[data-filter="Motion"][aria-pressed="true"]');
    const previewLimit = filmRow ? 3 : homePage ? 2 : 1;
    active.push(...candidates.slice(0,previewLimit-active.length).map(item=>item.video));
  }
  for (const video of previews) {
    if (!active.includes(video)) video.pause();
  }
  for (const video of active) {
    if (video.paused) playPreview(video);
  }
}
function schedulePreviews() {
  if (previewFrame) return;
  previewFrame = requestAnimationFrame(() => { previewFrame = 0; syncPreviews(); });
}
const videoObserver = 'IntersectionObserver' in window ? new IntersectionObserver(schedulePreviews,{
  threshold:[0,.15,.5,1]
}) : null;
if (previews.length) {
  addEventListener('scroll',schedulePreviews,{passive:true});
  addEventListener('resize',schedulePreviews,{passive:true});
  schedulePreviews();
}
previews.forEach(video => {
  if (control(video)) control(video).hidden = false;
  video.addEventListener('playing',() => {
    video.classList.add('is-playing'); video.parentElement.classList.add('has-live-frame');
    video.closest('.project-card').classList.remove('autoplay-blocked'); updatePreviewControl(video);
  });
  video.addEventListener('pause',() => {
    video.classList.remove('is-playing');
    video.parentElement.classList.remove('has-live-frame');
    updatePreviewControl(video);
  });
  videoObserver?.observe(video);
  control(video)?.addEventListener('click',() => {
    if (!video.paused) {
      individuallyPaused.add(video);
      if (manualPreview === video) manualPreview = null;
    } else {
      individuallyPaused.delete(video);
      blockedPreviews.delete(video);
      manualPreview = video;
      manualScrollY = scrollY;
      setPreviewsPaused(false);
    }
    syncPreviews();
  });
});
function setPreviewsPaused(paused) {
  previewsPaused = paused;
  if (paused) manualPreview = null;
  for (const toggle of document.querySelectorAll('[data-preview-toggle]')) {
    toggle.setAttribute('aria-pressed',String(paused));
    const label = paused ? copy.previewResume : copy.previewPause;
    for (const layer of toggle.querySelectorAll('.action-label,.action-ink')) layer.textContent = label;
  }
}
for (const toggle of document.querySelectorAll('[data-preview-toggle]')) {
  toggle.addEventListener('click',() => {
    setPreviewsPaused(!previewsPaused);
    syncPreviews();
  });
}
addEventListener('pageshow',event => { if (event.persisted) {root.dataset.intro='settled';syncPreviews();} });
document.addEventListener('visibilitychange',() => {root.classList.toggle('motion-suspended',document.hidden);syncPreviews();});

const catalogGrid = document.querySelector('.catalog-grid');
if (catalogGrid) {
  const layouts = JSON.parse(document.querySelector('#catalog-rows').textContent);
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = new Map([...catalogGrid.querySelectorAll('[data-case-slug]')].map(card => [card.dataset.caseSlug,card]));
  const count = document.querySelector('[data-count]');
  const legacy = new Map([['UX/UI','Web'],['Printing','Identity'],['3D','All'],['Lab','Motion']]);
  let active = 'All';
  function applyFilter(category, updateURL) {
    const key = legacy.get(category) || category;
    const selected = Object.hasOwn(layouts,key) ? key : 'All';
    if (selected !== active) {
      const rows = layouts[selected].map(({items,style}) => {
        const row = document.createElement('div');
        row.className = 'catalog-row';
        row.classList.toggle('catalog-row--three',items.length === 3);
        row.style.cssText = style;
        for (const slug of items) {
          const card = cards.get(slug);
          const link = card.querySelector('.project-card-link');
          const address = new URL(link.href);
          address.searchParams.set('category',selected);
          link.href = address.href;
          row.append(card);
        }
        return row;
      });
      catalogGrid.replaceChildren(...rows);
      active = selected;
    }
    for (const button of filters) button.setAttribute('aria-pressed',String(button.dataset.filter === selected));
    const total = layouts[selected].reduce((sum,row)=>sum+row.items.length,0);
    const form = new Intl.PluralRules(root.lang).select(total);
    count.textContent = (copy.projectsShown[form] || copy.projectsShown.other).replace('{count}',total);
    if (updateURL) {
      const address = new URL(location.href);
      if (selected === 'All') address.searchParams.delete('category');
      else address.searchParams.set('category',selected);
      if (address.href !== location.href) history.pushState(null,'',address);
      dispatchEvent(new Event('portfolio:urlchange'));
    }
    syncPreviews();
  }
  const readFilter = () => applyFilter(new URL(location.href).searchParams.get('category'),false);
  readFilter();
  for (const button of filters) button.addEventListener('click',() => applyFilter(button.dataset.filter,true));
  addEventListener('popstate',() => {
    readFilter();
    dispatchEvent(new Event('portfolio:urlchange'));
  });
}
const caseNavigation = document.querySelector('#case-navigation');
if (caseNavigation) {
  const options = JSON.parse(caseNavigation.textContent);
  const filter = new URL(location.href).searchParams.get('category');
  if (Object.hasOwn(options,filter)) {
    const { listing,label,nextUrl,nextTitle } = options[filter];
    const back = document.querySelector('[data-case-back]');
    const next = document.querySelector('[data-case-next]');
    back.href = listing;
    for (const layer of back.querySelectorAll('.action-label,.action-ink')) layer.textContent = label;
    next.href = nextUrl;
    next.querySelector('strong').textContent = nextTitle;
  }
}

const dialog = document.querySelector('.lightbox');
if (dialog) {
  const fullImage = dialog.querySelector('img');
  const caption = dialog.querySelector('.lightbox-caption p');
  const original = dialog.querySelector('[data-original]');
  const previous = dialog.querySelector('[data-previous]');
  const next = dialog.querySelector('[data-next]');
  const close = dialog.querySelector('[data-close]');
  const counter = dialog.querySelector('[data-image-count]');
  let opener;
  let images = [];
  let index = 0;
  function showImage(position) {
    index = (position + images.length) % images.length;
    const { image, alt, caption:label } = images[index].dataset;
    fullImage.src = image;
    fullImage.alt = alt;
    caption.textContent = label || alt;
    original.href = image;
    counter.textContent = copy.position.replace('{current}',index+1).replace('{total}',images.length);
    previous.hidden = next.hidden = images.length < 2;
  }
  document.querySelectorAll('[data-image]').forEach(button => button.addEventListener('click',() => {
    opener = button;
    const gallery = button.closest('[data-gallery]');
    images = gallery ? [...gallery.querySelectorAll('[data-image]')] : [button];
    showImage(images.indexOf(button));
    dialog.showModal();
    document.body.classList.add('image-open');
    close.focus();
  }));
  previous.addEventListener('click',() => showImage(index-1));
  next.addEventListener('click',() => showImage(index+1));
  close.addEventListener('click',() => dialog.close());
  dialog.addEventListener('keydown',event => {
    if (images.length < 2 || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showImage(index + (event.key === 'ArrowRight' ? 1 : -1));
  });
  dialog.addEventListener('click',event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close',() => {
    document.body.classList.remove('image-open');
    opener?.focus({preventScroll:true});
  });
}
document.addEventListener('play',event => {
  if (!event.target.matches?.('video.case-video')) return;
  for (const player of document.querySelectorAll('video.case-video')) {
    if (player !== event.target) player.pause();
  }
},true);
