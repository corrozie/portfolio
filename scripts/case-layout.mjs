export function caseContent(project, ui) {
  const { t, esc, zoom, film, links } = ui;
  const { case: c, edition: e } = t;
  const record = project.records[0];
  const image = (item, i) => item.images[i];
  function gallery(images, variant = 'wide') {
    if (!images.length) return '';
    const columns = variant === 'triple'
      ? ` style="--art-columns:${images.map(item=>`minmax(0,${item.width/item.height}fr)`).join(' ')}"` : '';
    return `<div class="case-gallery case-gallery--${variant}"${columns}>${images.map(item => zoom(item)).join('')}</div>`;
  }
  const more = (images, label = e.details) => images.length
    ? `<details class="case-extras"><summary>${esc(label)}</summary>${gallery(images,'pair')}</details>` : '';
  const text = value => value ? `<p>${esc(value)}</p>` : '';
  const section = ({id,title,body,source}) => body
    ? `<section class="case-chapter" id="${id}" data-gallery${source ? ` data-source-record="${source.id}"` : ''}>${title ? `<h2 data-reveal>${esc(title)}</h2>` : ''}${body}</section>` : '';
  const entry = (item, body, title = item.title) => section({id:item.anchor,title,body,source:item});
  const cover = (item = project.cover) => `<div class="project-cover" data-gallery>${zoom(item)}</div>`;
  const decisionList = items => items.map(({title,text:copy}) =>
    `<div class="decision"><h3>${esc(title)}</h3>${text(copy)}</div>`).join('');
  const decisions = decisionList(project.decisions || []);
  const context = () => section({
    id:'context',title:c.context,
    body:(project.context !== project.summary ? text(project.context) : '') +
      (project.task ? `<div class="case-brief"><h3>${esc(c.brief)}</h3>${text(project.task)}</div>` : '') +
      (project.scope ? `<div class="case-brief"><h3>${esc(t.v2.scope)}</h3>${text(project.scope)}</div>` : '') +
      (decisions ? `<div class="case-decisions"><h3>${esc(e.design)}</h3><div>${decisions}</div></div>` : '')
  });
  const result = () => section({id:'outcome',title:c.result,body:text(project.outcome)});
  const caseLink = (slug, label) => `<div class="case-links"><a class="text-link action-fill" href="${ui.url('work/'+slug+'/')}">${esc(label)}</a></div>`;
  const rail = items => `<nav class="case-chapters" aria-label="${esc(c.sections)}">${items.map(([id,title])=>`<a href="#${id}">${esc(title)}</a>`).join('')}</nav>`;

  function materials() {
    if (project.primary === 'Web') {
      const screens = entry(record,cover()+links(record),'');
      const details = project.detailImages || [];
      return (details.length ? screens : `<div id="visuals">${screens}</div>`) +
        section({id:'visuals',title:e.details,body:gallery(details,'pair')}) +
        (project.slug === 'atletour' ? result() : '');
    }

    if (['saint-petersburg','echowave'].includes(project.slug)) {
      const city = project.slug === 'saint-petersburg';
      const board = project.identityRecords.find(item => item.anchor.endsWith('identity'));
      const logo = project.identityRecords.find(item => item.anchor.endsWith('logo'));
      const palette = project.palette?.map(color=>`<li><span style="background:${esc(color.hex)}"></span>${esc(color.name)}</li>`).join('');
      const identity = section({id:'identity',title:e.system,body:text(project.identityIntro) +
        (palette ? `<ul class="case-palette">${palette}</ul>` : '') +
        (logo ? entry(logo,gallery(logo.images.slice(0,2),'pair')+more(logo.images.slice(2)),null) : '') +
        gallery(project.detailImages || [],'pair') +
        `<div id="${board.anchor}" data-source-record="${board.id}">${more(board.images,e.fullBoard)}</div>`});
      const applications = project.records.map((item, index) => {
        if (city && index < 2) {
          const main = index === 0 ? [] : [item.images[0]];
          return entry(item,text(item.summary)+gallery(main)+gallery(item.images.slice(4),'triple')+more(item.images.slice(1,4)));
        }
        if (city) return entry(item,text(item.summary)+gallery([item.images[0]])+gallery(item.images.slice(1),'pair'));
        if (index === 0) return entry(item,text(item.summary)+gallery(item.images.slice(0,2),'pair')+gallery([{...item.images[2],anchor:'echowave-shirts'},item.images[3]],'pair'));
        if (index === 1) return entry(item,text(item.summary)+gallery(item.images.slice(0,2),'pair')+gallery(item.images.slice(2),'pair'));
        if (index === 2) return entry(item,text(item.summary)+gallery([item.images[0]])+gallery([item.images[1]],'single'));
        return '';
      }).join('');
      return (city ? cover() : '') + rail([['context',c.context],['identity',e.system],['visuals',e.materials]]) +
        identity + `<div id="visuals">${applications}</div>` + result();
    }

    if (project.slug === 'vitium') {
      const looks = [[0,3,4],[1,5,6],[2,7,8]].map(([model,back,front]) => {
        const prints = [image(record,front),image(record,back)];
        const ratios = prints.map(item=>item.width/item.height);
        const columns = ratios.map(ratio=>`minmax(0,${ratio}fr)`).join(' ');
        const totalRatio = ratios.reduce((sum,ratio)=>sum+ratio,0);
        return `<section class="case-look" data-gallery><h3>${esc(image(record,model).name)}</h3>
        <div class="case-look-spread" style="--print-columns:${columns};--print-ratio-total:${totalRatio}">
          ${zoom(image(record,model))}
          <div class="case-look-prints" role="group" aria-label="${esc(e.prints)}">${prints.map(item=>zoom(item)).join('')}</div>
        </div></section>`;
      }).join('');
      const related = ui.projects.find(item => item.slug === project.filmSlug);
      const [group, ...portraits] = project.photos;
      return rail([['visuals',e.materials],['photoshoot',project.shootTitle],['film',related.title]]) +
        `<div id="visuals">${entry(record,looks + gallery([image(record,9)],'logo'),e.materials)}</div>` +
        section({id:'photoshoot',title:project.shootTitle,body:text(project.shootIntro) +
          gallery([group]) + gallery(portraits,'shoot')}) +
        section({id:'film',title:related.title,body:text(project.filmIntro) +
          film(related.coverRecord) + caseLink(related.slug,t.v2.openCase)});
    }

    if (project.slug === 'homakoll-elastic') {
      return cover() + `<div id="visuals">${entry(record,gallery([record.images[1]]),e.artwork)}</div>`;
    }

    if (project.slug === 'headphones-infographics') {
      return `<div id="visuals">${entry(record,gallery(record.images,'infographics'),'')}</div>`;
    }

    if (project.slug === 'university-communications') {
      return `<div id="visuals">${entry(record,[[1,2],[3,4],[0,5]].map(pair=>gallery(pair.map(i=>record.images[i]),'pair')).join(''),'')}</div>`;
    }

    if (project.slug === 'sports-club') {
      const displays = project.records.find(item => item.anchor === 'sports-club-displays');
      const merch = project.records.find(item => item.anchor === 'sports-club-merch');
      return `<div id="visuals">${entry(displays,gallery([image(displays,0),image(displays,2)],'rollup') +
        gallery([image(displays,1),image(displays,3)],'pair'))}
        ${entry(merch,gallery(merch.images,'pair'))}</div>`;
    }

    if (project.slug === 'touchdesigner-lab') {
      const order = ['audio-reactive-flowers','blob-tracking','particles-red','particles-blue','audio-reactive-violet','audio-reactive-white'];
      const experiments = new Map(project.records.map(item => [item.anchor,item]));
      return `<div class="case-experiments" id="visuals">${order.map(anchor => {
        const experiment = experiments.get(anchor);
        return entry(experiment,film(experiment)+text(experiment.summary));
      }).join('')}</div>`;
    }

    if (record.video) {
      const production = project.production;
      return `<div id="visuals">${entry(record,film(record),'')}</div>` +
        (production ? section({id:'production',title:production.title,
          body:`<div class="case-decisions"><div>${decisionList(production.items)}</div></div>`}) : '') +
        section({id:'frames',title:e.frames,body:gallery(project.detailImages || [],'pair')}) +
        (project.brandSlug ? result() + caseLink(project.brandSlug,ui.projects.find(item => item.slug === project.brandSlug).title) : '');
    }

    if (project.slug === 'urban-photo-studio') {
      return cover() + `<div id="visuals">${entry(record,gallery([image(record,6)]) +
        gallery([0,1,2,4].map(i=>image(record,i)),'pair') + more([image(record,5)]),e.materials)}</div>`;
    }

    if (record.tags.includes('Presentation')) {
      const slides = record.images.filter(image => image.kind === 'slide');
      return `<div id="visuals">${entry(record,links(record) +
        cover(slides[0]) + gallery(slides.slice(1),'presentation'),'')}</div>`;
    }

    const images = project.slug === 'glorious-evolution' ? [image(record,1),image(record,0)] : record.images;
    return `<div id="visuals">${entry(record,gallery(images,images.length > 1 ? 'artwork' : 'single'),'')}</div>`;
  }

  return context() + `<div class="case-materials">${materials()}</div>`;
}
