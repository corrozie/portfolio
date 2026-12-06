import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { getContent, languageCodes, localizedPath, projectCount, siteBase } from '../src/i18n/index.js';

const origin = 'https://corrozie.github.io';
const asset = p => siteBase + p;
const assetHash = createHash('sha256');
for (const file of ['styles.css','main.js','language.js']) assetHash.update(await fs.readFile('src/' + file));
const version = assetHash.digest('hex').slice(0,12);
const runtimeAsset = name => asset(name) + '?v=' + version;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lines = values => values.map(esc).join('<br>');
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const arrow = (direction = 'right') => `<svg class="arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="${direction === 'right' ? 'M4 12h15m-6-6 6 6-6 6' : 'M5 19 19 5M5 5h14v14'}" stroke="currentColor" stroke-width="1.5"/></svg>`;
const mark = '<svg class="asterisk" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M14 1v26M1 14h26M5 5l18 18M5 23 23 5" stroke="currentColor" stroke-width="2"/></svg>';
const resume = asset('files/anastasia-darycheva-resume.pdf');

function renderSite(lang) {
  const { t, profile, projects } = getContent(lang);
  const url = route => localizedPath(lang, route);
  const img = (image, { lazy = true, sizes = '(max-width:760px) 90vw, 85vw' } = {}) => `<img src="${asset('assets/' + image.file)}" ${image.small ? `srcset="${asset('assets/' + image.small)} 700w, ${asset('assets/' + image.file)} ${image.width}w" sizes="${sizes}"` : ''} alt="${esc(image.alt)}" width="${image.width}" height="${image.height}" loading="${lazy ? 'lazy' : 'eager'}" decoding="async">`;
  const languageSwitch = route => `<nav class="language-switch" aria-label="${esc(t.language.label)}">${languageCodes.map((code, i) => `${i ? '<span aria-hidden="true">/</span>' : ''}<a href="${localizedPath(code, route)}" data-language="${code}" hreflang="${code}" aria-label="${esc(t.language[code])}"${lang === code ? ' aria-current="true"' : ''}>${code.toUpperCase()}</a>`).join('')}</nav>`;
  const header = route => `<a class="skip" href="#main">${esc(t.nav.skip)}</a><header class="header wrap">
    <a class="logo" href="${url('')}" aria-label="${esc(t.nav.home)}">${mark}corrozie</a>
    <div class="header-controls"><nav class="nav" id="navigation" aria-label="${esc(t.nav.label)}">
      <a href="${url('work/')}">${esc(t.nav.work)}</a><a href="${url('')}#about">${esc(t.nav.about)}</a>
      <a href="${resume}" hreflang="en" type="application/pdf">${esc(t.nav.resume)} ${arrow('up')}</a>
      <a class="nav-contact" href="${url('')}#contact">${esc(t.nav.contact)} ${arrow('up')}</a>
    </nav>${languageSwitch(route)}<button class="menu-button" data-menu aria-controls="navigation" aria-expanded="false">${esc(t.nav.menu)}<span class="menu-lines" aria-hidden="true"></span></button></div>
  </header>`;
  const contact = () => `<section class="contact wrap" id="contact" aria-labelledby="contact-title">
    <div class="contact-upper"><h2 id="contact-title">${esc(t.contact.title[0])}<br><span>${esc(t.contact.title[1])}</span></h2><p>${lines(t.contact.intro)}</p></div>
    <div class="contact-links"><a class="contact-link" href="mailto:${profile.email}">${profile.email}${arrow('up')}</a><a class="contact-link" href="${profile.telegram}" target="_blank" rel="noopener noreferrer">${esc(t.contact.telegram)} ${arrow('up')}</a></div>
    <footer class="footer"><span>© ${new Date().getUTCFullYear()} ${esc(profile.name)}<br>${esc(t.contact.discipline)}</span><a href="#top">${esc(t.contact.top)} ${arrow('up')}</a></footer>
  </section>`;
  const layout = ({ title, description, body, route = '', image = 'assets/og-cover.jpg', type = 'website' }) => `<!doctype html>
  <html lang="${lang}" id="top" data-type="service" data-base="${siteBase}" data-route="${esc(route)}"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#111111"><meta name="color-scheme" content="dark"><meta name="page-type" content="service"><meta name="site-kind" content="other">
    <title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${origin + url(route)}">
    ${languageCodes.map(code => `<link rel="alternate" hreflang="${code}" href="${origin + localizedPath(code, route)}">`).join('')}<link rel="alternate" hreflang="x-default" href="${origin + localizedPath('en', route)}">
    <meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin + url(route)}"><meta property="og:image" content="${origin + asset(image)}"><meta property="og:image:alt" content="${esc(title)}"><meta property="og:site_name" content="Corrozie — ${esc(profile.name)}"><meta property="og:locale" content="${lang === 'ru' ? 'ru_RU' : 'en_US'}"><meta property="og:locale:alternate" content="${lang === 'ru' ? 'en_US' : 'ru_RU'}">
    <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
    <link rel="preload" href="${asset('fonts/' + (lang === 'ru' ? 'oswald-cyrillic-600.woff2' : 'barlow-condensed-600.woff2'))}" as="font" type="font/woff2" crossorigin><link rel="preload" href="${asset('fonts/manrope-' + (lang === 'ru' ? 'cyrillic' : 'latin') + '.woff2')}" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="${runtimeAsset('styles.css')}"><script src="${runtimeAsset('language.js')}"></script><script src="${runtimeAsset('main.js')}" defer></script>
  </head><body>${header(route)}${body}${contact()}<script type="application/json" id="client-i18n">${json(t.client)}</script><script type="application/ld+json">${json({'@context':'https://schema.org','@type':'Person',name:profile.name,url:origin + url(''),jobTitle:t.job,sameAs:[profile.telegram]})}</script></body></html>`;
  const card = (project, wide = false) => `<a class="project ${wide ? 'wide' : ''}" href="${url('work/' + project.slug + '/')}" data-category="${project.category}" data-reveal><div class="project-image">${img(project.images[0],{lazy:false,sizes:wide ? '90vw' : '(max-width:760px) 90vw, 44vw'})}<span class="project-open">${arrow('up')}</span></div><div class="project-info"><div><h3>${esc(project.shortTitle || project.title)}</h3><p>${esc(project.cardLabel)}</p></div><span class="project-year">${project.year}</span></div></a>`;

  const home = () => {
    const h = t.home;
    const selected = ['echowave','taxi-monitoring','prolitkult','atletour'].map(slug => projects.find(p => p.slug === slug));
    return layout({title:h.title,description:h.description,body:`<main id="main">
      <section class="hero wrap" aria-labelledby="hero-title"><div class="hero-copy"><h1 id="hero-title">${t.nameLines.map(line => `<span>${esc(line)}</span>`).join('')}</h1><p class="discipline">${esc(h.discipline)}</p><p class="hero-intro">${lines(h.intro)}</p>
        <div class="hero-actions"><a class="button" href="#selected-work">${esc(h.explore)} ${arrow()}</a><a class="text-link" href="#about">${esc(h.aboutLink)} ${arrow('up')}</a></div><p class="hero-note"><span></span>${esc(h.note)}</p></div>
        <div class="portrait-stage"><div class="portrait-orbit" aria-hidden="true"></div><div class="portrait-block" aria-hidden="true"></div><img class="portrait" src="${asset('assets/portrait.webp')}" alt="${esc(h.portraitAlt)}" width="1100" height="1259" fetchpriority="high"><span class="portrait-caption" aria-hidden="true">${esc(h.portraitCaption)}</span></div>
        <div class="hero-bottom"><a class="scroll-cue" href="#selected-work">${esc(h.scroll)} ${arrow()}</a><span>${esc(h.period)}</span><span>${esc(h.disciplines)}</span></div>
      </section>
      <section class="section wrap" id="selected-work" aria-labelledby="work-title"><div class="section-top"><h2 id="work-title">${lines(h.selectedTitle)}<span style="color:var(--accent)">.</span></h2><p>${esc(h.selectedIntro)}</p></div><div class="work-grid">${selected.map((p,i) => card(p,i === 0 || i === 3)).join('')}</div><div class="view-all"><a class="work-index-link" href="${url('work/')}">${esc(h.viewAll.replace('{count}',projects.length))} ${arrow()}</a></div></section>
      <section class="about wrap" id="about" aria-labelledby="about-title"><h2 id="about-title">${esc(h.aboutTitle[0])}<br><span>${lines(h.aboutTitle[1])}</span></h2><div><p class="about-lead">${esc(h.aboutLead)}</p>${h.aboutBody.map(p => `<p class="about-body">${esc(p)}</p>`).join('')}
        <div class="skills"><div><h3>${esc(h.skillsTitle)}</h3><p>${lines(h.skills)}</p></div><div><h3>${esc(h.toolsTitle)}</h3><p>${lines(h.tools)}</p></div></div><div class="experience">${h.experience.map(e => `<div class="experience-row"><time>${esc(e.period)}</time><div><h3>${esc(e.title)}</h3><p>${esc(e.text)}</p></div></div>`).join('')}</div><a class="text-link" href="${resume}" hreflang="en" type="application/pdf" download="anastasia-daricheva-resume-en.pdf">${esc(h.resume)} ${arrow('up')}</a></div>
      </section></main>`});
  };
  const index = () => layout({title:t.catalog.title,description:t.catalog.description,route:'work/',body:`<main class="wrap catalog" id="main"><div class="index-header"><h1>${esc(t.catalog.heading)}<span>.</span></h1><p>${esc(t.catalog.intro)}</p></div><div class="filters" role="group" aria-label="${esc(t.catalog.filters)}">${['all','UX/UI','Identity','Motion'].map((f,i) => `<button data-filter="${f}" aria-pressed="${i === 0}">${esc(i === 0 ? t.catalog.all : t.categories[f])}</button>`).join('')}</div><p class="sr-only" role="status" id="filter-status">${esc(projectCount(projects.length,lang))}</p><div class="work-grid">${projects.map(p => card(p)).join('')}</div></main>`});
  const casePage = (project, i) => {
    const c = t.case;
    const next = projects[(i + 1) % projects.length];
    return layout({title:`${project.title} — ${profile.name}`,description:project.summary,route:'work/' + project.slug + '/',image:'assets/' + project.images[0].file,type:'article',body:`<main id="main"><section class="case-top wrap"><a class="back-link" href="${url('work/')}">${arrow()}${esc(c.all)}</a><div class="case-title-row"><h1>${esc(project.title)}</h1><p>${esc(project.summary)}</p></div><dl class="case-meta">${[[c.discipline,project.categoryLabel],[c.year,project.year],[c.role,project.role],[c.type,project.format]].map(([label,value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl><div class="case-cover">${img(project.images[0],{lazy:false})}</div></section>
      <div class="case-body wrap"><nav class="case-nav" aria-label="${esc(c.sections)}"><a href="#context">${esc(c.context)}</a><a href="#decisions">${esc(c.decisions)}</a><a href="#visuals">${esc(project.video ? c.filmVisuals : c.visuals)}</a><a href="#result">${esc(c.result)}</a></nav><article class="case-narrative">
        <section class="case-section" id="context"><h2>${esc(c.brief)}</h2><p class="lead">${esc(project.task)}</p><p>${esc(project.context)}</p><p>${esc(project.scope)}</p></section>
        <section class="case-section" id="decisions"><h2>${esc(c.decisions)}</h2>${project.decisions.map(d => `<div class="decision"><h3>${esc(d.title)}</h3><p>${esc(d.text)}</p></div>`).join('')}</section>
        <section class="case-section" id="visuals"><h2>${esc(project.video ? c.film : c.closer)}</h2><p>${esc(project.visualNote || c.visualNote)}</p>${project.video ? `<video controls preload="metadata" poster="${asset('assets/' + project.images[0].file)}" style="width:100%;margin-top:24px" aria-label="${esc(c.videoLabel)}"><source src="${asset('assets/' + project.video)}" type="video/mp4">${esc(c.videoUnsupported)} <a href="${asset('assets/' + project.video)}">${esc(c.downloadFilm)}</a>.</video>` : ''}<div class="gallery">${project.images.slice(project.images.length === 1 ? 0 : 1).map(a => `<figure style="margin:0"><button class="image-zoom" data-zoom="${asset('assets/' + a.file)}" aria-label="${esc(c.enlarge.replace('{alt}',a.alt))}">${img(a,{lazy:false})}<span class="zoom-label">${esc(c.viewImage)} ${arrow('up')}</span></button><figcaption style="font-size:12px;color:var(--muted);margin-top:10px">${esc(a.caption)}</figcaption></figure>`).join('')}</div></section>
        <section class="case-section case-result" id="result"><h2>${esc(c.outcome)}</h2><p class="lead">${esc(project.outcome)}</p>${project.links.length ? `<div class="case-links">${project.links.map(l => `<a class="text-link" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)} ${arrow('up')}</a>`).join('')}</div>` : ''}</section>
      </article></div><a class="next-project wrap" href="${url('work/' + next.slug + '/')}"><div><p>${esc(c.next)}</p><h2>${esc(next.shortTitle || next.title)}</h2></div>${arrow('up')}</a></main><dialog id="image-viewer" aria-label="${esc(c.dialog)}"><button type="button">${esc(c.closeImage)} ×</button><img alt=""></dialog>`});
  };
  const notFound = () => layout({title:t.error.title,description:t.error.description,route:'404.html',body:`<main class="wrap error-page" id="main"><h1>${esc(t.error.heading)}</h1><p>${esc(t.error.text)}</p><a class="button" href="${url('work/')}">${esc(t.error.back)} ${arrow()}</a></main>`});
  return { home, index, casePage, notFound, projects };
}

await fs.mkdir('dist',{recursive:true});
await fs.cp('public','dist',{recursive:true});
for (const file of ['styles.css','main.js','language.js']) await fs.copyFile('src/' + file,'dist/' + file);
async function write(lang,route,html) {
  const dest = path.join('dist',lang === 'en' ? route : 'ru/' + route,'index.html');
  await fs.mkdir(path.dirname(dest),{recursive:true});
  await fs.writeFile(dest,html);
}
const routes = ['', 'work/'];
for (const lang of languageCodes) {
  const site = renderSite(lang);
  await write(lang,'',site.home()); await write(lang,'work',site.index());
  for (const [i,project] of site.projects.entries()) {
    await write(lang,'work/' + project.slug,site.casePage(project,i));
    if(lang === 'en') routes.push('work/' + project.slug + '/');
  }
  await fs.writeFile(path.join('dist',lang === 'en' ? '' : 'ru','404.html'),site.notFound());
}
await fs.writeFile('dist/.nojekyll','');
await fs.writeFile('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${languageCodes.flatMap(lang => routes.map(route => `<url><loc>${origin + localizedPath(lang,route)}</loc></url>`)).join('')}</urlset>`);
await fs.writeFile('dist/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${origin + siteBase}sitemap.xml\n`);
console.log('Built EN and RU homepages, catalogs, six cases and 404 pages.');
