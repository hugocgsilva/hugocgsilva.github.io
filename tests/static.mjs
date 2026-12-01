import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {parse} from 'parse5';
import {HtmlValidate} from 'html-validate';
const root=process.cwd(),base='https://hugocgsilva.github.io';
const files=(dir='')=>fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>e.name.startsWith('.')||e.name.startsWith('_')||['node_modules','tests','scripts','docs'].includes(e.name)?[]:e.isDirectory()?files(dir+'/'+e.name):[(dir+'/'+e.name).replace(/^\//,'')]);
const htmls=files().filter(p=>p.endsWith('.html')&&!p.startsWith('google'));
const errors=[],warnings=[],pages=new Map();let links=0,images=0,scripts=0;
const validator=new HtmlValidate({rules:{'close-order':'error','no-dup-id':'error','no-dup-attr':'error','element-permitted-content':'error','element-permitted-parent':'error','input-missing-label':'error'}});
for(const p of htmls){
 const text=fs.readFileSync(p,'utf8'),nodes=[];const tree=parse(text);(function visit(n){if(n.tagName)nodes.push(n);for(const c of n.childNodes||[])visit(c)})(tree);
 const attr=(n,k)=>n.attrs?.find(a=>a.name===k)?.value;
 const ids=new Set(nodes.map(n=>attr(n,'id')).filter(Boolean));pages.set('/'+p,{nodes,ids,attr,text});
 const report=await validator.validateString(text,p);for(const result of report.results)for(const m of result.messages)errors.push(`${p}:${m.line} ${m.ruleId} ${m.message}`);
 for(const n of nodes){
  if(n.tagName==='script'&&!attr(n,'src')){const js=n.childNodes.map(n=>n.value||'').join('');try{if(attr(n,'type')==='application/ld+json')JSON.parse(js);else if(!attr(n,'type')||attr(n,'type')==='text/javascript'){new vm.Script(js);scripts++;}}catch(e){errors.push(p+': script '+e.message)}}
  if(n.tagName==='img'){images++;if(attr(n,'alt')===undefined)errors.push(p+': missing image alt');}
 }
 if(!text.includes('hs-analytics.js'))errors.push(p+': missing shared consent module');
 if(/245[., \u202f]?000/.test(text))errors.push(p+': outdated terrace price');
 if(/RE\/MAX|remax\.pt|35045148/.test(text))errors.push(p+': retired identity or withdrawn property');
 if(text.includes('{{price:'))errors.push(p+': unresolved price');
}
for(const [p,{nodes,attr}] of pages){
 for(const n of nodes)for(const k of ['href','src']){const value=attr(n,k);if(!value||/^(mailto:|tel:|data:|javascript:)/.test(value))continue;let url;try{url=new URL(value,base+p)}catch{errors.push(p+': invalid URL '+value);continue}if(url.origin!==base)continue;links++;
  const file=decodeURIComponent(url.pathname).replace(/^\//,'')+(url.pathname.endsWith('/')?'index.html':'');if(!fs.existsSync(file)){errors.push(p+': missing '+value);continue}
  if(url.hash){const target=pages.get('/'+file);if(target&&!target.ids.has(decodeURIComponent(url.hash.slice(1))))errors.push(p+': missing anchor '+value)}
 }
 const alternates=nodes.filter(n=>attr(n,'rel')==='alternate'&&attr(n,'hreflang'));
 for(const n of alternates){const dest=new URL(attr(n,'href'));let target=dest.pathname+(dest.pathname.endsWith('/')?'index.html':'');const page=pages.get(target);if(!page){errors.push(p+': hreflang target missing '+target);continue}const back=page.nodes.some(n=>page.attr(n,'rel')==='alternate'&&new URL(page.attr(n,'href'),base).pathname===p.replace(/index.html$/,''));if(!back)errors.push(p+': nonreciprocal hreflang '+target);}
}
for(const p of files().filter(p=>p.endsWith('.js')))try{new vm.Script(fs.readFileSync(p,'utf8'));scripts++;}catch(e){errors.push(p+': '+e.message)}
const sitemap=fs.readFileSync('sitemap.xml','utf8');for(const [,url]of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)){const pathname=new URL(url).pathname;assert(pages.has(pathname+(pathname.endsWith('/')?'index.html':'')),'Sitemap target: '+url)}
console.log(JSON.stringify({pages:pages.size,internalLinksAndAssets:links,images,scripts,errors,warnings},null,2));
if(errors.length)process.exitCode=1;
