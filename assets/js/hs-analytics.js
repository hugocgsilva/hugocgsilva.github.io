/* Shared consent-gated analytics. No form values, URLs with query strings or link text. */
(function(){
"use strict";
if(window.hsAnalytics)return;
const id="G-0TQ9LZE13V",key="hs_analytics_consent";
let preference=null,loaded=false;
try{preference=localStorage.getItem(key);}catch(e){}
const lang=(document.documentElement.lang||"pt").split("-")[0];
const path=location.pathname;
const refs={"apartamento-terraco-vila-do-conde-1037470":"1037470","t1-aqueduto-fracao-3":"126981026-3","t1-aqueduto-fracao-4":"126981026-4"};
const slug=path.split("/").pop().replace(/\.html$/,"");
const property=["apartamento-terraco-vila-do-conde-1037470","t1-aqueduto-fracao-3","t1-aqueduto-fracao-4","moradia-t5-caxinas","conjunto-imobiliario-rio-ave"].includes(slug);
const canonical=document.querySelector('link[rel="canonical"]')?.getAttribute('href');
const safeLocation=canonical?new URL(canonical,location.origin).origin+new URL(canonical,location.origin).pathname:location.origin+path;
const catalogue={...refs,"moradia-t5-caxinas":"moradia-t5-caxinas","conjunto-imobiliario-rio-ave":"conjunto-imobiliario-rio-ave"};
const videos={fy491TJKdkc:"presentation",lA8IMlUMhZQ:"reformulation","5pAhdLiZrIs":"presentation",x_d9kc0hA_k:"presentation"};
const allowed={property_type:["all","apartment","house","complex","apartamento","moradia","conjunto"],property_typology:["all","T1","T2","T5","complex","conjunto"],transaction_mode:["all","sale","assignment","venda","cedencia"],sort_order:["default","asc","desc","price-asc","price-desc"],content_type:["all","video","reformulation","presentation"],video_only:["yes","no"],video_category:["all","apartamento","moradia","reformulacao","empreendimento"],simulator_type:["rental_yield","rehabilitation"],source_page:["videos","property","portfolio"]};
window["ga-disable-"+id]=true;
window.dataLayer=window.dataLayer||[];
function send(){window.dataLayer.push(arguments);}
function track(name,params){
 if(preference!=="accepted"||!loaded||!/^[a-z][a-z0-9_]{0,39}$/.test(name))return;
 const data={page_language:lang,page_location:safeLocation,page_referrer:"",...(property?{property_id:slug}:{}),...(refs[slug]?{property_reference:refs[slug]}:{})};
 const ref=params&&String(params.property_reference||params.property_id||params.property||"");
 const match=Object.keys(catalogue).find(key=>key===ref||catalogue[key]===ref);
 if(match){data.property_id=match;if(refs[match])data.property_reference=refs[match];}
 if(params){
  if(Object.hasOwn(videos,params.video_id)){data.video_id=params.video_id;data.video_type=videos[params.video_id];}
  for(const [key,values] of Object.entries(allowed))if(values.includes(params[key]))data[key]=params[key];
  if(Number.isInteger(params.results_count)&&params.results_count>=0&&params.results_count<=100)data.results_count=params.results_count;
  if(Number.isInteger(params.image_number)&&params.image_number>=1&&params.image_number<=100)data.image_number=params.image_number;
  if([249500,300000,500000,750000].includes(Number(params.maximum_price)))data.maximum_price=Number(params.maximum_price);
 }
 send("event",name,data);
}
window.trackEvent=track;
window.gtag=function(command,name,params){if(command==="event")track(name,params);};
function enable(){
 if(preference!=="accepted")return;
 window["ga-disable-"+id]=false;
 if(loaded)return;
 loaded=true;
 send("js",new Date());
 send("config",id,{send_page_view:false,ignore_referrer:true,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:safeLocation,page_referrer:""});
 const script=document.createElement("script");script.async=true;script.src="https://www.googletagmanager.com/gtag/js?id="+id;document.head.appendChild(script);
 track("page_view");if(property)track("property_view");
}
function choose(value){
 preference=value;try{localStorage.setItem(key,value);}catch(e){}
 if(value==="accepted")enable();else{
 window["ga-disable-"+id]=true;
 for(const n of ["_ga","_ga_0TQ9LZE13V"]){document.cookie=n+"=; Max-Age=0; path=/";document.cookie=n+"=; Max-Age=0; path=/; domain="+location.hostname;}
 }
}
window.hsAnalytics={track,choose};
const words={pt:["Preferências de privacidade","O Google Analytics só é ativado com a sua autorização.","Aceitar","Recusar"],en:["Privacy preferences","Google Analytics is only enabled with your permission.","Accept","Reject"],fr:["Préférences de confidentialité","Google Analytics est activé uniquement avec votre accord.","Accepter","Refuser"]}[lang]||["Privacy preferences","Google Analytics is only enabled with your permission.","Accept","Reject"];
function init(){
 let notice=document.getElementById("cookie-notice");
 if(!notice){notice=document.createElement("aside");notice.id="cookie-notice";notice.className="cookie-notice";notice.setAttribute("role","region");notice.setAttribute("aria-label",words[0]);notice.style.cssText="position:fixed;bottom:16px;left:16px;right:16px;max-width:680px;background:white;color:#14233b;padding:20px;z-index:9999;border:1px solid #dfe4e9;border-radius:12px;box-shadow:0 6px 24px #0002";notice.innerHTML="<strong>"+words[0]+"</strong><p>"+words[1]+"</p><div class='actions'><button class='btn secondary' type='button' id='accept-analytics'>"+words[2]+"</button> <button class='btn secondary' type='button' id='reject-analytics'>"+words[3]+"</button></div>";document.body.appendChild(notice);}
 notice.hidden=preference==="accepted"||preference==="rejected";
 if(!notice.querySelector('[data-privacy-link]')){const a=document.createElement('a');a.dataset.privacyLink='';a.href={pt:'/privacidade.html',en:'/en/privacy.html',fr:'/fr/confidentialite.html'}[lang]||'/privacidade.html';a.textContent={pt:'Política de privacidade',en:'Privacy policy',fr:'Politique de confidentialité'}[lang];notice.appendChild(a);}
 for(const [button,value] of [["accept-analytics","accepted"],["reject-analytics","rejected"]])document.getElementById(button)?.addEventListener("click",()=>{choose(value);notice.hidden=true;});
 let settings=document.getElementById("cookie-settings");if(!settings){settings=document.createElement("button");settings.type="button";settings.id="cookie-settings";settings.className="btn secondary";settings.textContent=words[0];(document.querySelector("footer")||document.body).appendChild(settings);}
 settings.addEventListener("click",()=>{notice.hidden=false;});
 document.addEventListener("click",e=>{
 const a=e.target.closest("a,button");if(!a)return;
 const href=a.getAttribute("href")||"";
 const parameters={property:a.dataset.property,video_id:a.dataset.videoId||a.dataset.hsVideo};
 if(!parameters.video_id&&/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(href)){const url=new URL(href);parameters.video_id=url.searchParams.get('v')||url.pathname.split('/').pop();}
 const event=a.dataset.track;
 if(event){track(event,parameters);return;}
 if(/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href))track("whatsapp_click",parameters);
 else if(href.startsWith("tel:"))track("phone_click",parameters);
 else if(href.startsWith("mailto:"))track("email_click",parameters);
 else if(/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(href))track("youtube_click",parameters);
 if(a.hasAttribute("data-hs-video"))track("property_video_load",parameters);
 },true);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
enable();
})();
