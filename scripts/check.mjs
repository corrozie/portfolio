import fs from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('dist');
const problems=[];
async function walk(dir){const out=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())out.push(...await walk(p));else out.push(p);}return out;}
const files=await walk(root);
const pages=files.filter(f=>f.endsWith('.html'));
for(const file of pages){
 const html=await fs.readFile(file,'utf8');const label=path.relative(root,file);
 if(!/<html[^>]+lang="en"/.test(html))problems.push(label+': missing language');
 if((html.match(/<h1\b/g)||[]).length!==1)problems.push(label+': needs one h1');
 if(!/<meta name="description" content="[^"]+"/.test(html))problems.push(label+': missing description');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 if(new Set(ids).size!==ids.length)problems.push(label+': duplicate ids');
 for(const m of html.matchAll(/<(?:a|link|img|source)\b[^>]*\b(?:href|src)="([^"]+)"/g)){
  const ref=m[1].replace(/&amp;/g,'&');
  if(ref.startsWith('#')){if(!ids.includes(ref.slice(1)))problems.push(label+': missing anchor '+ref);continue;}
  if(!ref.startsWith('/portfolio/'))continue;
  const [pathname,anchor]=ref.slice(11).split('#');
  let dest=path.join(root,decodeURIComponent(pathname));
  try{const info=await fs.stat(dest);if(info.isDirectory())dest=path.join(dest,'index.html');await fs.access(dest);if(anchor){const target=await fs.readFile(dest,'utf8');if(!target.includes(`id="${anchor}"`))problems.push(label+': missing anchor '+ref);}}catch{problems.push(label+': missing '+ref);}
 }
 for(const img of html.matchAll(/<img\b[^>]*>/g)){if(!/\balt=/.test(img[0]))problems.push(label+': image without alt');}
 const og=html.match(/property="og:image" content="https:\/\/corrozie.github.io\/portfolio\/([^"]+)"/);
 if(!og||!files.includes(path.join(root,og[1])))problems.push(label+': missing Open Graph image');
}
for(const font of ['manrope-latin.woff2','barlow-condensed-600.woff2']){const b=await fs.readFile(path.join(root,'fonts',font));if(b.subarray(0,4).toString()!=='wOF2')problems.push('Invalid WOFF2 '+font);}
if(problems.length){console.error(problems.join('\n'));process.exitCode=1;}else console.log(`Checked ${pages.length} HTML pages: routes, anchors, local assets, image alternatives, metadata and WOFF2 fonts.`);
