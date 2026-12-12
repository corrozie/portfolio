import { catalogRows, publicCaseOrder } from '../src/catalog-layout.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import data from '../src/data/portfolio.json' with {type:'json'};
import homeSelection from '../src/data/home.json' with {type:'json'};
import {locales,languageCodes,getContent} from '../src/i18n/index.js';
const root=path.resolve('dist');
const problems=[];
const assert=(condition,message)=>{if(!condition)problems.push(message);};
async function walk(dir){const out=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())out.push(...await walk(p));else out.push(p);}return out;}
const files=await walk(root);
const pages=files.filter(file=>file.endsWith('.html'));
const cache=new Map(await Promise.all(pages.map(async file=>[file,await fs.readFile(file,'utf8')])));
assert(pages.length===(data.cases.length+3)*languageCodes.length,'Unexpected page count');
for(const [file,html] of cache){
 const label=path.relative(root,file);
 const lang=label.startsWith('ru'+path.sep)?'ru':'en';
 if (html.includes('http-equiv="refresh"')) {
  const slug=path.basename(path.dirname(file));
  assert(getContent(lang).hidden.includes(slug) && html.includes('noindex') && html.includes('url=/portfolio/'),label+': archived redirect');
  continue;
 }
 assert(html.includes(`<html lang="${lang}"`),label+': document language');
 assert(!html.includes('undefined'),label+': unresolved copy');
 assert(!html.includes('data-motion-toggle'),label+': removed motion switch');
 assert(!html.includes('class="arrow"')&&!html.includes('project-open'),label+': decorative arrow/icon');
 assert(!html.includes('contact-finale')&&!html.includes('section-trail'),label+': retired decoration');
 assert(!html.includes('portrait-plaque'),label+': removed portrait nameplate');
 assert(!/Дарычев|Дари́чев|Darycheva/.test(html),label+': incorrect surname');
 assert(html.includes(`data-language="${lang}" hreflang="${lang}" aria-label=`)&&html.includes('aria-current="true"'),label+': active language');
 for(const code of languageCodes)assert(html.includes(`rel="alternate" hreflang="${code}"`),label+': alternate '+code);
 assert((html.match(/<h1\b/g)||[]).length===1,label+': heading hierarchy');
 assert(/<meta name="description" content="[^"]+"/.test(html),label+': description');
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 assert(new Set(ids).size===ids.length,label+': duplicate ids');
 assert(!/https?:[^"'<>\s]*(?:amazonaws|X-Amz-|secure.notion-static)/i.test(html),label+': temporary media URL');
 for(const m of html.matchAll(/(?:href|src|poster|data-src|data-image|data-collage-animation)="([^"]+)"/g)){
  const ref=m[1].replace(/&amp;/g,'&');
  if(ref.startsWith('#')){assert(ids.includes(ref.slice(1)),label+': missing anchor '+ref);continue;}
  if(!ref.startsWith('/portfolio/'))continue;
  const parsed=new URL(ref,'https://corrozie.github.io');
  let dest=path.join(root,decodeURIComponent(parsed.pathname.slice('/portfolio/'.length)));
  try{
   const stat=await fs.stat(dest);if(stat.isDirectory())dest=path.join(dest,'index.html');
   assert(await fs.stat(dest).then(s=>s.isFile()),label+': invalid target '+ref);
   if(parsed.hash&&dest.endsWith('.html'))assert(cache.get(dest)?.includes(`id="${parsed.hash.slice(1)}"`),label+': missing target anchor '+ref);
  }catch{problems.push(label+': missing '+ref);}
 }
}
const recordIds=data.records.map(r=>r.id);
assert(new Set(recordIds).size===recordIds.length,'Duplicate source records');
const mapped=data.cases.flatMap(c=>c.recordIds);
assert(!(data.excludedAnchors||[]).some(anchor=>data.records.some(record=>record.anchor===anchor)||data.cases.some(project=>project.slug===anchor)),'Editorially removed works must stay unpublished');
assert(mapped.length===recordIds.length&&new Set(mapped).size===recordIds.length&&recordIds.every(id=>mapped.includes(id)),'Source record coverage');
for(const lang of languageCodes){
 const prefix=lang==='en'?'':'ru/';
 const home=cache.get(path.join(root,prefix,'index.html'));
 const catalog=cache.get(path.join(root,prefix,'work/index.html'));
 const selected=[...home.matchAll(/data-record-id="([^"]+)"/g)].map(m=>m[1]);
 const expected=homeSelection.groups.flatMap(group=>group.anchors.flatMap(anchor=>{
  const id=data.records.find(record=>record.anchor===anchor)?.id;
  return group.previewImages ? group.previewImages.map(()=>id) : [id];
 }));
 const expectedPreviews=homeSelection.groups.flatMap(group=>group.anchors.flatMap(anchor=>{
  const id=data.records.find(record=>record.anchor===anchor)?.id;
  return group.previewImages ? group.previewImages.map(index=>id+':'+index) : [id];
 }));
 const selectedPreviews=[...home.matchAll(/data-preview-id="([^"]+)"/g)].map(m=>m[1]);
 assert(expected.every(Boolean),lang+': unknown editorial selection');
 assert(JSON.stringify([...selected].sort())===JSON.stringify([...expected].sort())&&JSON.stringify([...selectedPreviews].sort())===JSON.stringify([...expectedPreviews].sort())&&new Set(selectedPreviews).size===expectedPreviews.length,lang+': editorial source coverage and unique preview slots');
 assert(!homeSelection.groups.flatMap(group=>group.anchors).some(anchor=>['sports-club-merch','sports-club-displays','urban-photo-studio','echowave-logo'].includes(anchor)),lang+': excluded homepage work');
 const entries=[...catalog.matchAll(/data-case-slug="([^"]+)"/g)].map(m=>m[1]);
 assert(JSON.stringify(entries)===JSON.stringify(publicCaseOrder),lang+': exact public catalog order');
 assert(new Set(entries).size===entries.length,lang+': unique public cases');
 for(const [filter,rows] of Object.entries(catalogRows)){
  const slugs=rows.flat();
  assert(new Set(slugs).size===slugs.length&&slugs.every(slug=>entries.includes(slug)),lang+': invalid '+filter+' filter');
 }
 for(const project of getContent(lang).projects){
  const html=cache.get(path.join(root,prefix,'work',project.slug,'index.html'));
  assert([...project.records,...project.identityRecords].every(r=>html.includes(`data-source-record="${r.id}"`)),lang+': missing case record '+project.slug);
  assert(!html.includes('href="#outcome"') || project.outcome,lang+': blank outcome '+project.slug);
 }
 assert(home.includes(`files/anastasia-daricheva-resume-${lang}.pdf`),lang+': résumé language');
 assert(!locales[lang].home.tools.some(tool=>/HTML|CSS/.test(tool)),lang+': tools');
}
function keys(obj,prefix=''){return Object.entries(obj).flatMap(([key,value])=>value&&typeof value==='object'&&!Array.isArray(value)&&key!=='projectsShown'&&!['works','favorites','cases'].includes(key)?keys(value,prefix+key+'.'):[prefix+key]).sort();}
assert(JSON.stringify(keys(locales.en))===JSON.stringify(keys(locales.ru)),'Interface translation keys');
for(const record of data.records){
 assert(record.title.en&&record.title.ru&&record.summary.en&&record.summary.ru,record.id+': bilingual copy');
 if(record.category==='Motion')assert(record.video?.file&&record.video.preview,record.id+': playable motion');
}
if(problems.length){console.error(problems.join('\n'));process.exit(1);}
console.log(`Checked ${pages.length} pages, ${data.records.length} source records, ${publicCaseOrder.length} public cases, both languages and all local targets.`);
