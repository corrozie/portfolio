import { caseContent } from './case-layout.mjs';
import { catalogRows } from '../src/catalog-layout.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { getContent, languageCodes, localizedPath, projectCount, siteBase } from '../src/i18n/index.js';

const origin = 'https://corrozie.github.io';
const asset = p => siteBase + p;
const hash = createHash('sha256');
for (const file of ['styles.css', 'composition.css', 'main.js', 'language.js', 'scenes.js']) hash.update(await fs.readFile('src/' + file));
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
  const { t, profile, projects, hidden, homeGroups, collage } = getContent(lang);
  const url = route => localizedPath(lang, route);
  const resume = asset(`files/anastasia-daricheva-resume-${lang}.pdf`) + '?v=' + resumeVersions[lang];
  const workUrl = record => { const project=projects.find(project=>project.slug===record.caseSlug), anchor=record.caseLink?'':record.linkAnchor||(project.records.length>1?record.anchor:'');return url(`work/${record.caseSlug}/`)+(anchor?'#'+anchor:''); };
  const img = (image, { sizes = '(max-width:760px) 90vw, 85vw' } = {}) => `<img src="${asset('assets/' + image.file)}" ${image.small && image.width > 700 ? `srcset="${asset('assets/' + image.small)} 700w, ${asset('assets/' + image.file)} ${image.width}w" sizes="${sizes}"` : ''} alt="${esc(image.alt)}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async">`;
  const languageSwitch = route => `<nav class="language-switch" aria-label="${esc(t.language.label)}">${languageCodes.map((code, i) => `${i ? '<span aria-hidden="true">/</span>' : ''}<a href="${localizedPath(code, route)}" data-language="${code}" hreflang="${code}" aria-label="${esc(t.language[code])}"${lang === code ? ' aria-current="true"' : ''}>${code.toUpperCase()}</a>`).join('')}</nav>`;
  const header = route => `<a class="skip" href="#main">${esc(t.nav.skip)}</a><header class="header wrap">
    <a class="logo" href="${url('')}" aria-label="${esc(t.nav.home)}">${mark}corrozie</a>
    <div class="header-controls"><nav class="nav" id="navigation" aria-label="${esc(t.nav.label)}">
      <a href="${url('work/')}">${esc(t.nav.work)}</a><a href="${url('')}#about">${esc(t.nav.about)}</a>
      <a href="${resume}" hreflang="${lang}" type="application/pdf">${esc(t.nav.resume)}</a>
      <a class="nav-contact action-fill" href="${url('')}#contact">${esc(t.nav.contact)}</a>
    </nav>${languageSwitch(route)}<button class="menu-button action-fill" data-menu aria-controls="navigation" aria-expanded="false">${esc(t.nav.menu)}<span class="menu-lines" aria-hidden="true"></span></button></div>
  </header>`;
  const contact = () => `<section class="contact wrap" id="contact" aria-labelledby="contact-title"><div class="contact-content"><div class="contact-upper" data-reveal><h2 id="contact-title">${esc(t.contact.title[0])}<br><span>${esc(t.contact.title[1])}</span></h2><p>${lines(t.contact.intro)}</p></div><div class="contact-links" data-reveal><a class="contact-link" href="mailto:${profile.email}">${profile.email}</a><a class="contact-link" href="${profile.telegram}" target="_blank" rel="noopener noreferrer">${esc(t.contact.telegram)}</a></div></div><footer class="footer"><span>© ${new Date().getUTCFullYear()} ${esc(profile.name)}<br>${esc(t.contact.discipline)}</span><a href="#top">${esc(t.contact.top)}</a></footer></section>`;
  const layout = ({ title, description, body, route = '', image = 'assets/og-cover.jpg', type = 'website' }) => `<!doctype html>
  <html lang="${lang}" id="top" data-motion="reduced" data-type="service" data-base="${siteBase}" data-route="${esc(route)}"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101010"><meta name="color-scheme" content="dark"><meta name="page-type" content="service"><meta name="site-kind" content="other">
    <title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${origin + url(route)}">
    ${languageCodes.map(code => `<link rel="alternate" hreflang="${code}" href="${origin + localizedPath(code, route)}">`).join('')}<link rel="alternate" hreflang="x-default" href="${origin + localizedPath('en', route)}">
    <meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin + url(route)}"><meta property="og:image" content="${origin + asset(image)}"><meta property="og:image:alt" content="${esc(title)}"><meta property="og:site_name" content="Corrozie — ${esc(profile.name)}"><meta property="og:locale" content="${lang === 'ru' ? 'ru_RU' : 'en_US'}"><meta property="og:locale:alternate" content="${lang === 'ru' ? 'en_US' : 'ru_RU'}">
    <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
    <link rel="preload" href="${asset('fonts/' + (lang === 'ru' ? 'oswald-cyrillic-600.woff2' : 'barlow-condensed-600.woff2'))}" as="font" type="font/woff2" crossorigin><link rel="preload" href="${asset('fonts/manrope-' + (lang === 'ru' ? 'cyrillic' : 'latin') + '.woff2')}" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="${runtime('styles.css')}"><link rel="stylesheet" href="${runtime('composition.css')}"><script src="${runtime('language.js')}"></script><script src="${runtime('main.js')}" defer></script><script src="${runtime('scenes.js')}" defer></script>
  </head><body>${actionLayers(typeset(header(route)+body+contact()))}<script type="application/json" id="client-i18n">${json(t.client)}</script><script type="application/ld+json">${json({'@context':'https://schema.org','@type':'Person',name:profile.name,url:origin + url(''),jobTitle:t.job,sameAs:[profile.telegram]})}</script></body></html>`;

  const previewImage = record => record.cardImage || (record.video?.previewPoster ? {...record.images[0],file:record.video.previewPoster,small:null,width:record.video.previewWidth || record.video.width,height:record.video.previewHeight || record.video.height} : record.images[record.coverImageIndex ?? (record.caseSlug === 'metalcore-poster' ? 1 : 0)]);
  const preview = (record, image = previewImage(record), sizes) => {
    return `<div class="media-aperture"><div class="media-surface">${img(image, { sizes })}${record.video ? `<video data-preview data-src="${asset('assets/' + (record.video.preview || record.video.file))}" poster="${asset('assets/' + (record.video.previewPoster || record.video.poster))}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>` : ''}</div></div><span class="focus-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
  };
  function cardRatio(record) {
    if (record.category === 'UX/UI') return 16/9;
    if (record.caseSlug === 'homakoll-elastic') return 3/2;
    const image = previewImage(record);
    return image.width / image.height;
  }
  function cardRowStyle(records, catalog = false) {
    const ratios = records.map(cardRatio);
    const singleCatalogCard = catalog && ratios.length === 1;
    const tracks = singleCatalogCard ? [ratios[0],ratios[0]] : ratios;
    const columns = tracks.map(ratio=>`minmax(0,${ratio}fr)`).join(' ');
    return `--media-columns:${columns}`;
  }
  const media = (record, catalog) => {
    const image = previewImage(record);
    const sizes = catalog ? '(max-width:599px) 90vw, (max-width:1000px) 45vw, 48vw' : '(max-width:760px) 90vw, 48vw';
    return `<div class="project-media" data-fit="cover" style="--ratio:${cardRatio(record)};--fit:cover">${preview(record,image,sizes)}</div>`;
  };
  const card = (record, catalog = false) => `<article class="project-card" data-reveal data-record-id="${record.id}" data-preview-id="${record.previewId || record.id}"${catalog ? ` data-case-slug="${record.caseSlug}"` : ''}><a class="project-card-link" href="${workUrl(record)}${catalog ? '?category=All' : ''}">
    ${media(record,catalog)}
    <div class="project-info"><div><${catalog ? 'h2' : 'h4'}>${!catalog && record.caseSlug === 'vespera' ? esc(record.title) : projectHeading(record.title)}</${catalog ? 'h2' : 'h4'}><p>${esc(record.categoryLabel)}</p></div><span class="project-year">${esc(record.year)}</span></div></a>${record.video ? `<button class="preview-play action-fill" data-preview-play hidden aria-pressed="false" aria-label="${esc(t.v2.playPreview.replace('{title}',record.title))}" data-preview-title="${esc(record.title)}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path class="play-icon" d="m9 5 10 7-10 7V5Z" stroke="currentColor" stroke-width="1.5"/><path class="pause-icon" d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2"/></svg></button>` : ''}</article>`;
  const selected = () => homeGroups.map(group => {
    const destination = group.caseSlug ? 'work/' + group.caseSlug + '/' : group.route;
    return `<section class="work-group work-group--${group.layout}" id="selected-${group.id}" aria-labelledby="${group.id}-title">
      <div class="work-group-header"><h3 data-reveal id="${group.id}-title">${esc(group.title)}</h3><a class="text-link action-fill" href="${url(destination)}">${esc(group.caseSlug ? t.v2.openCase : t.v2.allInCategory)}</a></div>
      <div class="work-grid work-grid--${group.layout}" style="${cardRowStyle(group.records)}">${group.records.map(record=>card(record)).join('')}</div>
    </section>`;
  }).join('');
  const previewToggle = () => `<button class="preview-toggle action-fill" data-preview-toggle aria-pressed="false">${esc(t.v2.previewPause)}</button>`;
  const home = () => layout({ title:t.home.title, description:t.home.description, body:`<main id="main" class="home-main">
    <section class="hero wrap" aria-labelledby="hero-title">
      <div class="hero-copy"><h1 id="hero-title" data-enter style="--delay:.05s">${t.nameLines.map(name => `<span>${esc(name)}</span>`).join('')}</h1><p class="hero-discipline" data-enter style="--delay:.2s">${esc(t.home.discipline)}</p>
        <p class="hero-intro" data-enter style="--delay:.3s">${lines(t.home.intro)}</p>
        <div class="hero-actions" data-enter style="--delay:.44s"><a class="button action-fill" href="#work">${esc(t.home.explore)}</a><a class="button button--outline action-fill" href="#about">${esc(t.home.aboutLink)}</a></div>
        <p class="hero-note" data-enter style="--delay:.58s">${esc(t.home.note)}</p>
      </div>
      <div class="portrait-stage" aria-label="${esc(t.home.portraitAlt)}"><svg class="portrait-defs" width="0" height="0" aria-hidden="true"><defs><circle id="portrait-circle" cx=".5" cy=".62" r=".38"/><clipPath id="portrait-disc-clip" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".62" r=".378"/></clipPath><clipPath id="portrait-shape" clipPathUnits="objectBoundingBox"><use href="#portrait-circle"/><rect x=".16" y="0" width=".68" height=".5"/></clipPath></defs></svg><div class="portrait-field" aria-hidden="true"><div class="portrait-illumination"></div></div><span class="portrait-word" aria-hidden="true">CORROZIE</span><svg class="portrait-track" viewBox="0 0 600 600" fill="none" aria-hidden="true"><circle class="portrait-orbit-line" pathLength="1" cx="300" cy="300" r="278" stroke="#b54138"/><g class="portrait-track-spin"><circle cx="300" cy="300" r="278" stroke="#ff5147" stroke-width="2" stroke-dasharray="180 1567"/><circle cx="300" cy="22" r="6" fill="#ff5147"/></g></svg><div class="portrait-photo"><img class="portrait" src="${asset('assets/v2/portrait.webp')}" width="1100" height="1259" alt="${esc(t.home.portraitAlt)}" fetchpriority="high"></div></div>
    </section>
    <section class="section wrap" id="work" aria-labelledby="work-title"><div class="selected-heading"><h2 class="section-title" data-reveal id="work-title">${esc(t.home.selectedTitle[0])} <span class="accent">${esc(t.home.selectedTitle[1])}.</span></h2></div>
      <nav class="work-jumps" aria-label="${esc(t.edition.jump)}">${homeGroups.map(group=>`<a href="#selected-${group.id}"><span class="jump-full">${esc(group.title)}</span><span class="jump-short">${esc(group.jumpTitle)}</span></a>`).join('')}</nav>
      <div class="work-groups">${selected()}</div><div class="section-end" data-reveal><a class="button action-fill" href="${url('work/')}">${esc(t.home.viewAll)}</a></div>
    </section>
    <section class="about wrap section" id="about" aria-labelledby="about-title"><div class="about-visual"><h2 id="about-title" data-reveal>${esc(t.home.aboutTitle[0])}<br><span class="accent ${lang === 'ru' ? 'keep-line' : ''}">${t.home.aboutTitle[1].map(esc).join('<br>')}</span></h2>
      <figure class="practice-collage" data-reveal>
        <img src="${asset('assets/'+collage.file)}" srcset="${asset('assets/'+collage.small)} 720w, ${asset('assets/'+collage.file)} 1280w" sizes="(max-width:760px) min(90vw, 480px), 46vw" width="${collage.width}" height="${collage.height}" alt="${esc(collage.alt)}" fetchpriority="low" decoding="async">
        ${collage.links.map(({record,bounds})=>`<a class="collage-link" style="inset:${bounds.map(percent=>percent+'%').join(' ')}" href="${workUrl(record)}" aria-label="${esc(record.title)}"></a>`).join('')}
      </figure>
    </div><div class="about-copy" data-reveal><p class="about-lead">${esc(t.home.aboutLead)}</p>${t.home.aboutBody.map(p => `<p>${esc(p)}</p>`).join('')}<div class="skills"><div><h3>${esc(t.home.skillsTitle)}</h3>${t.home.skills.map(p => `<p>${esc(p)}</p>`).join('')}</div><div><h3>${esc(t.home.toolsTitle)}</h3>${t.home.tools.map(p => `<p>${esc(p)}</p>`).join('')}</div></div><div class="experience">${t.home.experience.map(item => `<div><span>${esc(item.period)}</span><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p></div>`).join('')}</div><a class="text-link action-fill" href="${resume}" download>${esc(t.home.resume)}</a></div></section>
  </main>` });
  const cardsByCase = new Map(projects.map(project => [project.slug, {
    ...project.coverRecord, coverImageIndex:project.coverRecord.coverImageIndex ?? (project.slug==='metalcore-poster' ? 1 : 0), title:project.title,
    year:project.year, categoryLabel:project.categoryLabel, caseLink:true
  }]));
  const catalogLayouts = Object.fromEntries(Object.entries(catalogRows).map(([category,rows])=>[
    category,rows.map(items=>({items,style:cardRowStyle(items.map(slug=>cardsByCase.get(slug)),true)}))
  ]));
  const catalogRow = ({items,style}) => `<div class="catalog-row${items.length===3 ? ' catalog-row--three' : ''}" style="${style}">${items.map(slug=>card(cardsByCase.get(slug),true)).join('')}</div>`;
  const index = () => layout({ title:t.catalog.title, description:t.catalog.description, route:'work/', body:`<main id="main" class="wrap section catalog"><div class="catalog-header" data-reveal><h1>${esc(t.catalog.heading)}<span class="accent">.</span></h1><p>${esc(t.catalog.intro)}</p></div>
    <div class="filters" role="group" aria-label="${esc(t.catalog.filters)}">${Object.keys(catalogRows).map(category => `<button class="action-fill" data-filter="${category}" aria-pressed="${category === 'All'}">${esc(category === 'All' ? t.catalog.all : t.catalog.directions[category])}</button>`).join('')}</div>
    <div class="catalog-count"><p data-count role="status" aria-live="polite">${projectCount(projects.length,lang)}</p>${previewToggle()}</div>
    <div class="catalog-grid">${catalogLayouts.All.map(catalogRow).join('')}</div>
    <script type="application/json" id="catalog-rows">${json(catalogLayouts)}</script></main>` });
  const zoom = image => `<figure class="case-art" data-reveal style="--art-ratio:${image.width/image.height};--natural-width:${image.width}px"${image.anchor ? ` id="${esc(image.anchor)}"` : ''}>
    <button class="image-zoom" data-image="${asset('assets/' + image.file)}" data-alt="${esc(image.alt)}" data-caption="${esc(image.caption)}" aria-label="${esc(t.case.enlarge.replace('{alt}',image.alt))}">
      ${img(image)}<span class="zoom-label action-fill">${esc(t.case.viewImage)}</span>
    </button>${image.caption ? `<figcaption>${esc(image.caption)}</figcaption>` : ''}</figure>`;
  const film = record => record.video ? `<figure class="film" data-reveal><video class="case-video" controls playsinline preload="none" poster="${asset('assets/' + record.video.poster)}" aria-label="${esc(record.title)}"><source src="${asset('assets/' + record.video.file)}" type="video/mp4">${esc(t.case.videoUnsupported)}</video><figcaption class="video-note">${esc(t.v2.play)} · <a href="${asset('assets/' + record.video.file)}" download>${esc(t.case.downloadFilm)}</a></figcaption></figure>` : '';
  const links = record => record.links?.length ? `<div class="case-links">${record.links.map(link => `<a class="text-link action-fill" href="${esc(link.href)}" target="_blank" rel="noopener noreferrer">${esc(link.label)}</a>`).join('')}</div>` : '';
  const lightbox = () => `<dialog class="lightbox composition-lightbox" aria-label="${esc(t.case.dialog)}">
    <div class="lightbox-toolbar">
      <button type="button" class="text-link action-fill" data-previous>${esc(t.edition.previous)}</button>
      <span data-image-count role="status"></span>
      <button type="button" class="text-link action-fill" data-next>${esc(t.edition.next)}</button>
      <button type="button" class="button button--outline action-fill lightbox-cross" data-close aria-label="${esc(t.case.closeImage)}">
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true" focusable="false"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      </button>
    </div>
    <div class="lightbox-stage"><img alt=""></div>
    <div class="lightbox-caption"><p></p><a class="text-link action-fill" data-original target="_blank" rel="noopener">${esc(t.edition.original)}</a></div>
  </dialog>`;
  const casePage = project => {
    const c = t.case;
    const mediaCover = project.coverRecord.video?.poster || project.cover.file;
    const navigation = Object.fromEntries(['All',...project.filters].map(filter => {
      const related = filter === 'All' ? projects : projects.filter(item => item.filters.includes(filter));
      const next = related[(related.indexOf(project)+1)%related.length];
      return [filter,{
        listing:url(filter === 'All' ? 'work/' : 'work/?category='+filter),
        label:filter === 'All' ? t.catalog.all : t.catalog.directions[filter],
        nextUrl:url('work/'+next.slug+'/?category='+filter),
        nextTitle:next.title
      }];
    }));
    const currentNavigation = navigation[project.primary];
    const meta=[[c.discipline,project.categoryLabel],[c.year,project.year],[c.role,project.role],[c.type,project.format],[c.tools,project.tools]];
    return layout({title:`${project.title} — ${profile.name}`,description:project.summary,
      route:`work/${project.slug}/`,image:'assets/'+mediaCover,type:'article',body:`<main id="main" class="composition-case">
      <section class="case-top wrap">
        <a class="back-link text-link action-fill" href="${currentNavigation.listing}" data-case-back>${esc(currentNavigation.label)}</a>
        <div class="case-title-row case-title-row--${project.slug}" data-reveal><h1>${projectHeading(project.title)}</h1><p>${esc(project.summary)}</p></div>
        ${project.award ? `<p class="case-award">${esc(project.award)}</p>` : ''}
        <dl class="case-meta${project.tools && project.format ? ' case-meta--with-tools' : ''}">${meta.filter(([,value])=>value).map(([label,value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
      </section>
      <div class="case-story wrap">${caseContent(project,{t,esc,zoom,film,links})}</div>
      <a class="next-project wrap" href="${currentNavigation.nextUrl}" data-case-next><span>${esc(c.next)}</span><strong>${esc(currentNavigation.nextTitle)}</strong></a>\n      <script type="application/json" id="case-navigation">${json(navigation)}</script></main>
      ${lightbox()}`});
  };
  const notFound = () => layout({title:t.error.title,description:t.error.description,route:'404.html',body:`<main class="wrap error-page" id="main"><h1>${esc(t.error.heading)}</h1><p>${esc(t.error.text)}</p><a class="button action-fill" href="${url('work/')}">${esc(t.error.back)}</a></main>`});
  return { home, index, casePage, notFound, projects, hidden };
}

// dist is generated output; refuse cleanup if the resolved path leaves this repository.
const output = path.resolve('dist');
if (path.dirname(output) !== process.cwd() || path.basename(output) !== 'dist') throw new Error('Unsafe output directory');
await fs.rm(output,{recursive:true,force:true});
await fs.mkdir(output,{recursive:true});
for (const name of await fs.readdir('public')) {
  if (name !== 'assets') await fs.cp(path.join('public',name),path.join(output,name),{recursive:true});
}
const mediaFiles = new Set();
function collectMedia(html) {
  for (const match of html.matchAll(/\/portfolio\/assets\/([^"'<>\s,?#]+)/g)) mediaFiles.add(match[1]);
}

for (const file of ['styles.css', 'composition.css','main.js','language.js','scenes.js']) await fs.copyFile('src/' + file,path.join(output,file));
const routes = ['', 'work/'];
async function write(lang,route,content) {
  const directory = path.join(output,lang === 'en' ? '' : lang,route);
  await fs.mkdir(directory,{recursive:true});
  collectMedia(content);
  await fs.writeFile(path.join(directory,'index.html'),content);
}
for (const lang of languageCodes) {
  const site = renderSite(lang);
  await write(lang,'',site.home());
  await write(lang,'work',site.index());
  for (const project of site.projects) {
    await write(lang,'work/' + project.slug,site.casePage(project));
    if (lang === 'en') routes.push('work/' + project.slug + '/');
  }
  const catalog = localizedPath(lang,'work/');
  for (const slug of site.hidden) {
    await write(lang,'work/'+slug,`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${catalog}"><link rel="canonical" href="${origin+catalog}"><title>Corrozie</title></head><body><a href="${catalog}">${esc(getContent(lang).t.edition.redirect)}</a></body></html>`);
  }
  await fs.writeFile(path.join(output,lang === 'en' ? '' : lang,'404.html'),site.notFound());
}
for (const name of mediaFiles) {
  const target = path.join(output,'assets',name);
  await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.copyFile(path.join('public','assets',name),target);
}
await fs.writeFile(path.join(output,'.nojekyll'),'');
await fs.writeFile(path.join(output,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${languageCodes.flatMap(lang => routes.map(route => `<url><loc>${origin + localizedPath(lang,route)}</loc></url>`)).join('')}</urlset>`);
await fs.writeFile(path.join(output,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${origin + siteBase}sitemap.xml\n`);
console.log(`Built ${routes.length * languageCodes.length + 2} pages: EN/RU, ${getContent('en').projects.length} cases.`);
