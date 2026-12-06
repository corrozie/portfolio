import fs from 'node:fs/promises';
import path from 'node:path';
import {locales,languageCodes,getContent} from '../src/i18n/index.js';
const root=path.resolve('dist');
const problems=[];
async function walk(dir){const out=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())out.push(...await walk(p));else out.push(p);}return out;}
const files=await walk(root);
const pages=files.filter(f=>f.endsWith('.html'));
for(const file of pages){
 const html=await fs.readFile(file,'utf8');const label=path.relative(root,file);
 const lang=label.startsWith('ru'+path.sep)?'ru':'en';
 if(!html.includes(`<html lang="${lang}"`))problems.push(label+': incorrect document language');
 if(html.includes('undefined'))problems.push(label+': unresolved translation');
 if(!html.includes(`data-language="${lang}" hreflang="${lang}"`)||!html.includes('aria-current="true"'))problems.push(label+': missing active language');
 for(const code of languageCodes){if(!html.includes(`rel="alternate" hreflang="${code}"`))problems.push(label+': missing alternate '+code);}
 if((html.match(/<h1\b/g)||[]).length!==1)problems.push(label+': needs one h1');
 if(!/<meta name="description" content="[^"]+"/.test(html))problems.push(label+': missing description');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 if(new Set(ids).size!==ids.length)problems.push(label+': duplicate ids');
 for(const m of html.matchAll(/<(?:a|link|img|source)\b[^>]*\b(?:href|src)="([^"]+)"/g)){
  const ref=m[1].replace(/&amp;/g,'&');
  if(ref.startsWith('#')){if(!ids.includes(ref.slice(1)))problems.push(label+': missing anchor '+ref);continue;}
  if(!ref.startsWith('/portfolio/'))continue;
  const parsed=new URL(ref,'https://corrozie.github.io');
  const pathname=parsed.pathname.slice(11),anchor=parsed.hash.slice(1);
  let dest=path.join(root,decodeURIComponent(pathname));
  try{const info=await fs.stat(dest);if(info.isDirectory())dest=path.join(dest,'index.html');await fs.access(dest);if(anchor){const target=await fs.readFile(dest,'utf8');if(!target.includes(`id="${anchor}"`))problems.push(label+': missing anchor '+ref);}}catch{problems.push(label+': missing '+ref);}
 }
 for(const img of html.matchAll(/<img\b[^>]*>/g)){if(!/\balt=/.test(img[0]))problems.push(label+': image without alt');}
 const og=html.match(/property="og:image" content="https:\/\/corrozie.github.io\/portfolio\/([^"]+)"/);
 if(!og||!files.includes(path.join(root,og[1])))problems.push(label+': missing Open Graph image');
}
for(const font of ['manrope-latin.woff2','barlow-condensed-600.woff2','manrope-cyrillic.woff2','oswald-cyrillic-600.woff2']){const b=await fs.readFile(path.join(root,'fonts',font));if(b.subarray(0,4).toString()!=='wOF2')problems.push('Invalid WOFF2 '+font);}
function compareCopy(reference,translation,key){
 if(typeof reference==='string'){if(typeof translation!=='string'||!translation.trim())problems.push('Missing text '+key);return;}
 if(Array.isArray(reference)&&(!Array.isArray(translation)||reference.length!==translation.length)){problems.push('Mismatched translation list '+key);return;}
 for(const child of Object.keys(reference))compareCopy(reference[child],translation?.[child],key+'.'+child);
 for(const child of Object.keys(translation||{}))if(!(child in reference)&&key!=='ru.client.projectsShown')problems.push('Unknown translation '+key+'.'+child);
}
compareCopy(locales.en,locales.ru,'ru');
for(const lang of languageCodes){for(const form of new Intl.PluralRules(lang).resolvedOptions().pluralCategories)if(!locales[lang].client.projectsShown[form])problems.push(lang+': missing plural form '+form);for(const p of getContent(lang).projects){if(!p.images.every(i=>i.alt&&i.caption)||!p.categoryLabel)problems.push(lang+': incomplete project '+p.slug);}}
if(pages.length!==18)problems.push('Expected 18 localized HTML pages');
if(problems.length){console.error(problems.join('\n'));process.exitCode=1;}else console.log(`Checked ${pages.length} EN/RU HTML pages: complete translations, language links, routes, anchors, assets, metadata and WOFF2 fonts.`);
