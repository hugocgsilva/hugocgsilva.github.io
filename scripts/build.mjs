import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const write=(p,s)=>fs.writeFileSync(path.join(root,p),s);
const properties=JSON.parse(read('data/properties.json'));
const ids={terrace:'apartamento-terraco-vila-do-conde-1037470',caxinas:'moradia-t5-caxinas',aqueduct:'t1-aqueduto-fracao-3',aqueduct4:'t1-aqueduto-fracao-4',rioave:'conjunto-imobiliario-rio-ave'};
const files=(dir)=>fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>e.name.startsWith('.')||e.name==='node_modules'?[]:e.isDirectory()?files(dir+'/'+e.name):[dir+'/'+e.name]);
for(const source of files('_templates')){
 const html=read(source).replace(/\{\{price:(\w+):(\w+)\}\}/g,(_,id,format)=>{
  const p=properties.find(p=>p.slug===ids[id]);if(!p||!Number.isSafeInteger(p.price)||p.price<=0)throw Error('Invalid price: '+id);
  return format==='raw'?String(p.price):p.price.toLocaleString({pt:'de-DE',en:'en-GB',fr:'fr-FR'}[format]).replaceAll('\u202f',' ');
 });
 if(html.includes('{{price:'))throw Error('Unresolved token: '+source);
 write(source.replace('_templates/',''),html);
}
write('assets/js/properties-data.js','/* Generated from data/properties.json by node scripts/build.mjs. */\nwindow.HS_PROPERTIES = '+JSON.stringify(properties,null,2)+';\n');
const publicFiles=files('.').filter(p=>p.endsWith('.html')&&!p.split('/').some(s=>s.startsWith('_')||s.startsWith('.')&&s!=='.')&&!p.startsWith('./docs/')&&!p.startsWith('./tests/')&&!p.startsWith('./scripts/'));
const urls=[];
for(const file of publicFiles){const html=read(file);if(/name=["']robots["'][^>]*noindex/i.test(html)||/google.*\.html$|404\.html$/.test(file))continue;const canonical=html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/);if(canonical)urls.push(canonical[1]);}
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...new Set(urls)].sort().map(url=>'  <url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n');
console.log('Generated static commercial pages, catalogue and '+new Set(urls).size+' sitemap URLs.');
