const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const menu=document.querySelector('[data-menu]');
const nav=document.querySelector('#navigation');
function closeMenu(){menu?.setAttribute('aria-expanded','false');nav?.classList.remove('is-open');}
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open);});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const wasOpen=menu?.getAttribute('aria-expanded')==='true';closeMenu();if(wasOpen)menu.focus();}});
document.addEventListener('click',e=>{if(nav?.classList.contains('is-open')&&!nav.contains(e.target)&&!menu.contains(e.target))closeMenu();});
const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target);}});},{threshold:.08}):null;
if(!reduced.matches&&observer){document.documentElement.classList.add('motion-ready');document.querySelectorAll('[data-reveal]').forEach(e=>observer.observe(e));}
const portrait=document.querySelector('.portrait-stage');
if(portrait&&matchMedia('(hover:hover) and (pointer:fine)').matches){portrait.addEventListener('pointermove',e=>{if(reduced.matches)return;const r=portrait.getBoundingClientRect();portrait.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*18+'px');portrait.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*12+'px');});portrait.addEventListener('pointerleave',()=>{portrait.style.setProperty('--mx','0px');portrait.style.setProperty('--my','0px');});}
const filterButtons=document.querySelectorAll('[data-filter]');
const clientCopy=JSON.parse(document.querySelector('#client-i18n').textContent);
function applyFilter(button,updateUrl=false){
  filterButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const f=button.dataset.filter;let count=0;
  document.querySelectorAll('[data-category]').forEach(project=>{project.hidden=f!=='all'&&project.dataset.category!==f;if(!project.hidden)count++;});
  const status=document.querySelector('#filter-status');
  if(status){const form=new Intl.PluralRules(document.documentElement.lang).select(count);status.textContent=(clientCopy.projectsShown[form]||clientCopy.projectsShown.other).replace('{count}',count);}
  if(updateUrl){const address=new URL(location.href);if(f==='all')address.searchParams.delete('category');else address.searchParams.set('category',f);history.replaceState(null,'',address);dispatchEvent(new Event('portfolio:urlchange'));}
}
filterButtons.forEach(button=>button.addEventListener('click',()=>applyFilter(button,true)));
const selectedFilter=new URL(location.href).searchParams.get('category');
const initialFilter=[...filterButtons].find(b=>b.dataset.filter===selectedFilter);
if(initialFilter)applyFilter(initialFilter);
const dialog=document.querySelector('#image-viewer');
let lastImageControl;
document.querySelectorAll('[data-zoom]').forEach(button=>button.addEventListener('click',()=>{if(!dialog?.showModal)return;lastImageControl=button;const img=button.querySelector('img');const full=dialog.querySelector('img');full.src=button.dataset.zoom;full.alt=img.alt;dialog.showModal();document.body.classList.add('dialog-open');}));
function closeImage(){dialog.close();document.body.classList.remove('dialog-open');lastImageControl?.focus();}
dialog?.querySelector('button').addEventListener('click',closeImage);
dialog?.addEventListener('cancel',e=>{e.preventDefault();closeImage();});
dialog?.addEventListener('click',e=>{if(e.target===dialog)closeImage();});
reduced.addEventListener('change',()=>{if(reduced.matches)document.querySelectorAll('[data-reveal]').forEach(e=>e.classList.add('is-visible'));});
