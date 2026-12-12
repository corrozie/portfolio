import { catalogLayout } from '../src/catalog-layout.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { getContent, languageCodes, localizedPath, projectCount, siteBase } from '../src/i18n/index.js';

const origin = 'https://corrozie.github.io';
const asset = p => siteBase + p;
const hash = createHash('sha256');
for (const file of ['styles.css', 'main.js', 'language.js', 'scenes.js']) hash.update(await fs.readFile('src/' + file));
const version = hash.digest('hex').slice(0, 12);
const runtime = name => asset(name) + '?v=' + version;
const resumeVersions = Object.fromEntries(await Promise.all(languageCodes.map(async lang => [lang,createHash('sha256').update(await fs.readFile(`public/files/anastasia-daricheva-resume-${lang}.pdf`)).digest('hex').slice(0,12)])));
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Apply nonbreaking spacing to visible text only; URLs, attributes and metadata stay literal.
const typeset = html => {
  let prose = false, heading = false;
  return html.replace(/<[^>]+>|[^<]+/g, token => {
    if(token.startsWith('<')){if(/^<(p|figcaption)\b/i.test(token))prose=true;if(/^<\/(p|figcaption)>/i.test(token))prose=false;if(/^<h[1-4]\b/i.test(token))heading=true;if(/^<\/h[1-4]>/i.test(token))heading=false;return token;}
    const branded=heading&&/^(?:Vespera|VITIUM)\s*—/i.test(token.trim());
    let text=heading&&!branded?token.replace(/[ \t]+—[ \t]+/g,': '):token;
    text=text.replace(/[ \t\u00a0]+—[ \t\u00a0]+/g,prose||branded?'\u00a0—\u00a0':'\u00a0— ');
    return text.replace(/(?<![\p{L}\p{N}])(a|an|the|i|in|on|at|by|of|to|for|as|with|from|into|through|over|under|about|and|or|в|во|к|ко|с|со|у|о|об|обо|от|до|на|по|из|за|под|над|при|для|без|про|через|между|перед|после|около|и|а|но|да|или)[ \t]+(?=[\p{L}\p{N}«“])/giu,'$1\u00a0');
  });
};
const projectHeading = title => { const parts=title.match(/^(VITIUM|Vespera)\s*—\s*(.+)$/i);return parts?esc(parts[1])+`<span class="project-title-subtitle">${esc(parts[2])}</span>`:esc(title); };
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const lines = values => values.map(esc).join('<br>');
// Compact actions contain only text, menu lines or SVG icons, never nested actions.
const actionLayers = html => html.replace(/<(a|button|span)\b([^>]*\bclass="[^"]*\baction-fill\b[^"]*"[^>]*)>([\s\S]*?)<\/\1>/g,
  (_,tag,attributes,content) => `<${tag}${attributes}><span class="action-label">${content}</span><span class="action-ink" aria-hidden="true">${content}</span></${tag}>`);
const mark = '<svg class="asterisk" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M14 1v26M1 14h26M5 5l18 18M5 23 23 5" stroke="currentColor" stroke-width="2"/></svg>';

function renderSite(lang) {
  const { t, profile, projects, records, homeGroups, collage } = getContent(lang);
  const url = route => localizedPath(lang, route);
  const resume = asset(`files/anastasia-daricheva-resume-${lang}.pdf`) + '?v=' + resumeVersions[lang];
  const workUrl = record => { const project=projects.find(project=>project.slug===record.caseSlug), anchor=record.linkAnchor||(project.records.length>1?record.anchor:'');return url(`work/${record.caseSlug}/`)+(anchor?'#'+anchor:''); };
  const img = (image, { lazy = true, sizes = '(max-width:760px) 90vw, 85vw' } = {}) => `<img src="${asset('assets/' + image.file)}" ${image.small && image.width > 700 ? `srcset="${asset('assets/' + image.small)} 700w, ${asset('assets/' + image.file)} ${image.width}w" sizes="${sizes}"` : ''} alt="${esc(image.alt)}" width="${image.width}" height="${image.height}" loading="${lazy ? 'lazy' : 'eager'}" decoding="async">`;
  const languageSwitch = route => `<nav class="language-switch" aria-label="${esc(t.language.label)}">${languageCodes.map((code, i) => `${i ? '<span aria-hidden="true">/</span>' : ''}<a href="${localizedPath(code, route)}" data-language="${code}" hreflang="${code}" aria-label="${esc(t.language[code])}"${lang === code ? ' aria-current="true"' : ''}>${code.toUpperCase()}</a>`).join('')}</nav>`;
  const header = route => `<a class="skip" href="#main">${esc(t.nav.skip)}</a><header class="header wrap">
    <a class="logo" href="${url('')}" aria-label="${esc(t.nav.home)}">${mark}corrozie</a>
    <div class="header-controls"><nav class="nav" id="navigation" aria-label="${esc(t.nav.label)}">
      <a href="${url('work/')}">${esc(t.nav.work)}</a><a href="${url('')}#about">${esc(t.nav.about)}</a>
      <a href="${resume}" hreflang="${lang}" type="application/pdf">${esc(t.nav.resume)}</a>
      <a class="nav-contact action-fill" href="${url('')}#contact">${esc(t.nav.contact)}</a>
    </nav>${languageSwitch(route)}<button class="menu-button action-fill" data-menu aria-controls="navigation" aria-expanded="false">${esc(t.nav.menu)}<span class="menu-lines" aria-hidden="true"></span></button></div>
  </header>`;
  const contact = () => `<section class="contact wrap" id="contact" aria-labelledby="contact-title"><div class="contact-content"><div class="contact-upper"><h2 id="contact-title">${esc(t.contact.title[0])}<br><span>${esc(t.contact.title[1])}</span></h2><p>${lines(t.contact.intro)}</p></div><div class="contact-links"><a class="contact-link" href="mailto:${profile.email}">${profile.email}</a><a class="contact-link" href="${profile.telegram}" target="_blank" rel="noopener noreferrer">${esc(t.contact.telegram)}</a></div></div><footer class="footer"><span>© ${new Date().getUTCFullYear()} ${esc(profile.name)}<br>${esc(t.contact.discipline)}</span><a href="#top">${esc(t.contact.top)}</a></footer></section>`;
  const layout = ({ title, description, body, route = '', image = 'assets/og-cover.jpg', type = 'website' }) => `<!doctype html>
  <html lang="${lang}" id="top" data-motion="reduced" data-type="service" data-base="${siteBase}" data-route="${esc(route)}"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101010"><meta name="color-scheme" content="dark"><meta name="page-type" content="service"><meta name="site-kind" content="other">
    <title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${origin + url(route)}">
    ${languageCodes.map(code => `<link rel="alternate" hreflang="${code}" href="${origin + localizedPath(code, route)}">`).join('')}<link rel="alternate" hreflang="x-default" href="${origin + localizedPath('en', route)}">
    <meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin + url(route)}"><meta property="og:image" content="${origin + asset(image)}"><meta property="og:image:alt" content="${esc(title)}"><meta property="og:site_name" content="Corrozie — ${esc(profile.name)}"><meta property="og:locale" content="${lang === 'ru' ? 'ru_RU' : 'en_US'}"><meta property="og:locale:alternate" content="${lang === 'ru' ? 'en_US' : 'ru_RU'}">
    <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
    <link rel="preload" href="${asset('fonts/' + (lang === 'ru' ? 'oswald-cyrillic-600.woff2' : 'barlow-condensed-600.woff2'))}" as="font" type="font/woff2" crossorigin><link rel="preload" href="${asset('fonts/manrope-' + (lang === 'ru' ? 'cyrillic' : 'latin') + '.woff2')}" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="${runtime('styles.css')}"><script src="${runtime('language.js')}"></script><script src="${runtime('main.js')}" defer></script><script src="${runtime('scenes.js')}" defer></script>
  </head><body>${actionLayers(typeset(header(route)+body+contact()))}<script type="application/json" id="client-i18n">${json(t.client)}</script><script type="application/ld+json">${json({'@context':'https://schema.org','@type':'Person',name:profile.name,url:origin + url(''),jobTitle:t.job,sameAs:[profile.telegram]})}</script></body></html>`;

  const previewImage = record => record.video?.previewPoster ? {...record.images[0],file:record.video.previewPoster,small:null,width:record.video.previewWidth || record.video.width,height:record.video.previewHeight || record.video.height} : record.images[record.coverImageIndex ?? (record.caseSlug === 'metalcore-poster' ? 1 : 0)];
  const preview = (record, image = previewImage(record)) => {
    return `<div class="media-aperture"><div class="media-surface">${img(image, { sizes: '(max-width:760px) 44vw, 48vw' })}${record.video ? `<video data-preview data-src="${asset('assets/' + (record.video.preview || record.video.file))}" poster="${asset('assets/' + (record.video.previewPoster || record.video.poster))}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>` : ''}</div></div><span class="focus-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
  };
  const media = (record, image = previewImage(record)) => `<div class="project-media" data-fit="${record.video ? 'cover' : image.fit || 'contain'}" style="--ratio:${record.video ? record.video.width / record.video.height : image.width / image.height};--fit:${record.video ? 'cover' : image.fit || 'contain'}">${preview(record,image)}</div>`;
  const catalogAttrs = (record, { all, filtered }) => {
    const wide = all.get(record.anchor);
    const category = filtered.get(record.anchor);
    return ` data-category="${record.catalogCategory}" style="--catalog-all-column:${wide.desktop};--catalog-filter-column:${category.desktop};--catalog-all-mobile:${wide.mobile};--catalog-filter-mobile:${category.mobile}"`;
  };
  const card = (record, catalogColumns = null) => `<article class="project-card" data-record-id="${record.id}" data-preview-id="${record.previewId || record.id}"${catalogColumns ? catalogAttrs(record, catalogColumns) : ''}><a class="project-card-link" href="${workUrl(record)}">
    ${media(record)}
    <div class="project-info"><div><${catalogColumns ? 'h2' : 'h4'}>${projectHeading(record.title)}</${catalogColumns ? 'h2' : 'h4'}><p>${esc(catalogColumns?t.categories[record.catalogCategory]:record.categoryLabel)}</p></div><span class="project-year">${esc(record.year)}</span></div></a>${record.video ? `<button class="preview-play action-fill" data-preview-play hidden aria-pressed="false" aria-label="${esc(t.v2.playPreview.replace('{title}',record.title))}" data-preview-title="${esc(record.title)}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path class="play-icon" d="m9 5 10 7-10 7V5Z" stroke="currentColor" stroke-width="1.5"/><path class="pause-icon" d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2"/></svg></button>` : ''}</article>`;
  const posterRows = records => {
    const row=(items,portrait)=>{const ratios=items.map(record=>previewImage(record).width/previewImage(record).height);return `<div class="poster-row ${portrait?'poster-row--portrait':'poster-row--landscape'}" style="--poster-columns:${ratios.map(r=>r+'fr').join(' ')};--row-max-width:${Math.round(ratios.reduce((a,b)=>a+b,0)*500+(items.length-1)*24)}px">${items.map(record=>card(record)).join('')}</div>`};
    return row(records.filter(record=>previewImage(record).width<previewImage(record).height),true)+row(records.filter(record=>previewImage(record).width>=previewImage(record).height),false);
  };
  const selected = () => homeGroups.map(group => {
    const destination = group.caseSlug ? 'work/' + group.caseSlug + '/' : group.route;
    return `<section class="work-group" id="selected-${group.id}" aria-labelledby="${group.id}-title"><div class="work-group-header" data-reveal><div><h3 id="${group.id}-title">${esc(group.title)}</h3><p class="work-group-category">${esc(group.category)}</p></div><p>${esc(group.summary)}</p><a class="text-link action-fill" href="${url(destination)}">${esc(group.caseSlug ? t.v2.openCase : group.route === 'work/' ? t.home.viewAll : t.v2.allInCategory)}</a></div><div class="work-grid work-grid--${group.layout}"${group.layout==='series' ? ` style="--preview-columns:${group.records.map(record=>(previewImage(record).width/previewImage(record).height)+'fr').join(' ')}"` : ''} data-reveal>${group.layout==='posters'?posterRows(group.records):group.records.map(record=>card(record)).join('')}</div></section>`;
  }).join('');
  const previewToggle = () => `<button class="preview-toggle action-fill" data-preview-toggle aria-pressed="false">${esc(t.v2.previewPause)}</button>`;
  const stat = (count, label) => `<span><strong>${count}</strong> ${esc(typeof label === 'string' ? label : label[new Intl.PluralRules(lang).select(count)] || label.other)}</span>`;
  const home = () => layout({ title:t.home.title, description:t.home.description, body:`<main id="main" class="home-main">
    <section class="hero wrap" aria-labelledby="hero-title">
      <div class="hero-copy"><h1 id="hero-title" data-enter style="--delay:.05s">${t.nameLines.map(name => `<span>${esc(name)}</span>`).join('')}</h1><p class="hero-discipline" data-enter style="--delay:.2s">${esc(t.home.discipline)}</p>
        <p class="hero-intro" data-enter style="--delay:.3s">${lines(t.home.intro)}</p>
        <div class="hero-actions" data-enter style="--delay:.44s"><a class="button action-fill" href="#work">${esc(t.home.explore)}</a><a class="text-link action-fill" href="#about">${esc(t.home.aboutLink)}</a></div>
        <p class="hero-note" data-enter style="--delay:.58s">${esc(t.home.note)}</p>
      </div>
      <div class="portrait-stage" aria-label="${esc(t.home.portraitAlt)}"><svg class="portrait-defs" width="0" height="0" aria-hidden="true"><defs><circle id="portrait-circle" cx=".5" cy=".62" r=".38"/><clipPath id="portrait-disc-clip" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".62" r=".378"/></clipPath><clipPath id="portrait-shape" clipPathUnits="objectBoundingBox"><use href="#portrait-circle"/><rect x=".16" y="0" width=".68" height=".5"/></clipPath></defs></svg><div class="portrait-field" aria-hidden="true"><div class="portrait-illumination"></div></div><span class="portrait-word" aria-hidden="true">CORROZIE</span><svg class="portrait-track" viewBox="0 0 600 600" fill="none" aria-hidden="true"><circle class="portrait-orbit-line" pathLength="1" cx="300" cy="300" r="278" stroke="#b54138"/><g class="portrait-track-spin"><circle cx="300" cy="300" r="278" stroke="#ff5147" stroke-width="2" stroke-dasharray="180 1567"/><circle cx="300" cy="22" r="6" fill="#ff5147"/></g></svg><div class="portrait-photo"><img class="portrait" src="${asset('assets/v2/portrait.webp')}" width="1100" height="1259" alt="${esc(t.home.portraitAlt)}" fetchpriority="high"></div></div>
    </section>
    <section class="section wrap" id="work" aria-labelledby="work-title"><div class="selected-heading" data-reveal><h2 class="section-title" id="work-title">${esc(t.home.selectedTitle[0])} <span class="accent">${esc(t.home.selectedTitle[1])}.</span></h2></div>
      <div class="work-groups">${selected()}</div><div class="section-end"><a class="button action-fill" href="${url('work/')}">${esc(t.home.viewAll)}</a><span>${stat(records.length,t.v2.works)} · ${stat(projects.length,t.v2.cases)}</span></div>
    </section>
    <section class="about wrap section" id="about" aria-labelledby="about-title"><div class="about-visual" data-reveal><h2 id="about-title">${esc(t.home.aboutTitle[0])}<br><span class="accent ${lang === 'ru' ? 'keep-line' : ''}">${t.home.aboutTitle[1].map(esc).join('<br>')}</span></h2>
      <div class="practice-collage">${collage.map(item=>`<a class="collage-piece collage-piece--${item.position}" data-depth="${item.depth}" style="--poster-ratio:${item.width}/${item.height}" href="${workUrl(item.record)}" aria-label="${esc(item.record.title)}"><img src="${asset('assets/'+item.asset)}"${item.animation ? ` data-collage-animation="${asset('assets/'+item.animation)}"` : ''} alt="${esc(item.record.title)}" loading="lazy" decoding="async" width="${item.width}" height="${item.height}"></a>`).join('')}</div>
    </div><div class="about-copy" data-reveal><p class="about-lead">${esc(t.home.aboutLead)}</p>${t.home.aboutBody.map(p => `<p>${esc(p)}</p>`).join('')}<div class="skills"><div><h3>${esc(t.home.skillsTitle)}</h3>${t.home.skills.map(p => `<p>${esc(p)}</p>`).join('')}</div><div><h3>${esc(t.home.toolsTitle)}</h3>${t.home.tools.map(p => `<p>${esc(p)}</p>`).join('')}</div></div><div class="experience">${t.home.experience.map(item => `<div><span>${esc(item.period)}</span><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p></div>`).join('')}</div><a class="text-link action-fill" href="${resume}" download>${esc(t.home.resume)}</a></div></section>
  </main>` });
  const catalogColumns = catalogLayout(records, record => {
    const { width, height } = record.video || previewImage(record);
    return width / height;
  });
  const index = () => layout({ title:t.catalog.title, description:t.catalog.description, route:'work/', body:`<main id="main" class="wrap section catalog"><div class="catalog-header"><h1>${esc(t.catalog.heading)}<span class="accent">.</span></h1><p>${esc(t.catalog.intro)}</p></div>
    <div class="filters" role="group" aria-label="${esc(t.catalog.filters)}">${['All',...Object.keys(t.categories)].map(category => `<button class="action-fill" data-filter="${category}" aria-pressed="${category === 'All'}">${esc(category === 'All' ? t.catalog.all : t.categories[category])}</button>`).join('')}</div>
    <div class="catalog-count"><p data-count role="status" aria-live="polite">${projectCount(records.length,lang)}</p><span>${stat(projects.length,t.v2.cases)}</span>${previewToggle()}</div><div class="catalog-grid">${records.map(record => card(record,catalogColumns)).join('')}</div></main>` });
  const zoom = (image, full = false) => `<figure${image.anchor ? ` id="${esc(image.anchor)}"` : ''}${full ? ' class="full"' : ''}><button class="image-zoom" style="--art-width:${Math.min(image.width,image.width/image.height*1050)}px" data-image="${asset('assets/' + image.file)}" data-alt="${esc(image.alt)}" aria-label="${esc(t.case.enlarge.replace('{alt}',image.alt))}">${img(image)}<span class="zoom-label action-fill">${esc(t.case.viewImage)}</span></button><figcaption>${esc(image.caption)}</figcaption></figure>`;
  const film = record => record.video ? `<figure class="film"><video class="case-video" controls playsinline preload="none" poster="${asset('assets/' + record.video.poster)}" aria-label="${esc(record.title)}"><source src="${asset('assets/' + record.video.file)}" type="video/mp4">${esc(t.case.videoUnsupported)}</video><figcaption class="video-note">${esc(t.v2.play)} · <a href="${asset('assets/' + record.video.file)}" download>${esc(t.case.downloadFilm)}</a></figcaption></figure>` : '';
  const links = record => record.links?.length ? `<div class="case-links">${record.links.map(link => `<a class="text-link action-fill" href="${esc(link.href)}" target="_blank" rel="noopener noreferrer">${esc(link.label)}</a>`).join('')}</div>` : '';
  const identity = project => project.identityRecords.length ? `<section class="case-identity" id="identity"><h3>${esc(project.identityTitle)}</h3><p>${esc(project.identityIntro)}</p>${project.identityRecords.map(record=>`<div id="${record.anchor}" data-source-record="${record.id}"><div class="gallery gallery--pair">${record.images.map((image,i)=>zoom(image,i===0||record.anchor.endsWith('identity')||image.width/image.height>2.2)).join('')}</div></div>`).join('')}</section>` : '';
  const casePage = (project, position) => {
    const next = projects[(position + 1) % projects.length];
    const c = t.case;
    return layout({ title:`${project.title} — ${profile.name}`, description:project.summary, route:`work/${project.slug}/`, image:'assets/' + project.cover.file, type:'article', body:`<main id="main"><section class="case-top wrap"><a class="back-link" href="${url('work/')}">${esc(c.all)}</a><div class="case-title-row case-title-row--${project.slug}"><h1>${projectHeading(project.title)}</h1><p>${esc(project.summary)}</p></div>
      <dl class="case-meta">${[[c.discipline,project.categoryLabel],[c.year,project.year],[c.role,project.role],[c.type,project.format]].map(([label,value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl><div class="case-cover" style="--art-width:${Math.min(project.cover.width,project.cover.width/project.cover.height*840)}px">${img(project.cover,{lazy:false})}</div></section>
      <div class="case-body wrap"><nav class="case-nav" aria-label="${esc(c.sections)}"><a href="#context">01 / ${esc(c.context)}</a><a href="#visuals">02 / ${esc(c.closer)}</a>${project.records.length > 1 ? project.records.map(record => `<a class="case-nav-record" href="#${record.anchor}">${esc(record.title)}</a>`).join('') : ''}${project.identityRecords.length ? `<a href="#identity">${esc(project.identityTitle)}</a>` : ''}<a href="#outcome">03 / ${esc(c.outcome)}</a></nav>
      <article class="case-narrative"><section class="case-section" id="context"><p class="eyebrow">${esc(t.v2.context)}</p><h2>${esc(c.context)}</h2><p class="lead">${esc(project.context)}</p>${project.task || project.scope ? `<div class="brief-grid${project.task && project.scope ? '' : ' brief-grid--single'}">${project.task ? `<div><h3>${esc(c.brief)}</h3><p>${esc(project.task)}</p></div>` : ''}${project.scope ? `<div><h3>${esc(t.v2.scope)}</h3><p>${esc(project.scope)}</p></div>` : ''}</div>` : ''}${project.decisions?.length ? `<div class="decisions">${project.decisions.map(item => `<div class="decision"><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p></div>`).join('')}</div>` : ''}</section>
      <section class="case-section" id="visuals"><p class="eyebrow">${esc(c.closer)}</p><h2>${esc(c.visuals)}</h2><p>${esc(c.visualNote)}</p>
      ${project.records.map(record => `<section class="record-section" id="${record.anchor}" data-source-record="${record.id}"><p class="record-tag">${esc(record.categoryLabel)}</p><h3>${esc(record.title)}</h3><p>${esc(record.summary)}</p>${film(record)}<div class="gallery ${record.images.length > 1 ? 'gallery--pair' : ''}">${record.images.map((image,i) => zoom(image, image.full || (i === 0 && record.galleryLayout !== 'pairs') || image.width / image.height > 2.2)).join('')}</div>${links(record)}</section>`).join('')}${identity(project)}</section>
      <section class="case-section case-result" id="outcome"><p class="eyebrow">${esc(c.outcome)}</p><h2>${esc(c.result)}</h2><p class="lead">${esc(project.outcome)}</p></section></article></div>
      <a class="next-project wrap" href="${url('work/' + next.slug + '/')}"><span>${esc(c.next)}</span><strong>${esc(next.title)}</strong></a></main>
      <dialog class="lightbox" aria-label="${esc(c.dialog)}"><button class="lightbox-close action-fill" data-close aria-label="${esc(c.closeImage)}">×</button><img alt=""><p></p></dialog>` });
  };
  const notFound = () => layout({title:t.error.title,description:t.error.description,route:'404.html',body:`<main class="wrap error-page" id="main"><h1>${esc(t.error.heading)}</h1><p>${esc(t.error.text)}</p><a class="button action-fill" href="${url('work/')}">${esc(t.error.back)}</a></main>`});
  return { home, index, casePage, notFound, projects };
}

// dist is generated output; refuse cleanup if the resolved path leaves this repository.
const output = path.resolve('dist');
if (path.dirname(output) !== process.cwd() || path.basename(output) !== 'dist') throw new Error('Unsafe output directory');
await fs.rm(output,{recursive:true,force:true});
await fs.mkdir(output,{recursive:true});
await fs.cp('public',output,{recursive:true});
for (const file of ['styles.css','main.js','language.js','scenes.js']) await fs.copyFile('src/' + file,path.join(output,file));
const routes = ['', 'work/'];
async function write(lang,route,content) {
  const directory = path.join(output,lang === 'en' ? '' : lang,route);
  await fs.mkdir(directory,{recursive:true});
  await fs.writeFile(path.join(directory,'index.html'),content);
}
for (const lang of languageCodes) {
  const site = renderSite(lang);
  await write(lang,'',site.home());
  await write(lang,'work',site.index());
  for (const [i,project] of site.projects.entries()) {
    await write(lang,'work/' + project.slug,site.casePage(project,i));
    if (lang === 'en') routes.push('work/' + project.slug + '/');
  }
  await fs.writeFile(path.join(output,lang === 'en' ? '' : lang,'404.html'),site.notFound());
}
await fs.writeFile(path.join(output,'.nojekyll'),'');
await fs.writeFile(path.join(output,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${languageCodes.flatMap(lang => routes.map(route => `<url><loc>${origin + localizedPath(lang,route)}</loc></url>`)).join('')}</urlset>`);
await fs.writeFile(path.join(output,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${origin + siteBase}sitemap.xml\n`);
console.log(`Built ${routes.length * languageCodes.length + 2} pages: EN/RU, ${getContent('en').projects.length} cases.`);
