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
const safeLocation=location.origin+path;
window["ga-disable-"+id]=true;
window.dataLayer=window.dataLayer||[];
function send(){window.dataLayer.push(arguments);}
function track(name,params){
 if(preference!=="accepted"||!loaded||!/^[a-z][a-z0-9_]{0,39}$/.test(name))return;
 const data={page_language:lang,page_location:safeLocation,page_referrer:"",...(property?{property_id:slug}:{}),...(refs[slug]?{property_reference:refs[slug]}:{})};
 const ref=params&&String(params.property_reference||params.property_id||params.property||"");
 if(Object.values(refs).includes(ref))data.property_reference=ref;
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
 for(const [button,value] of [["accept-analytics","accepted"],["reject-analytics","rejected"]])document.getElementById(button)?.addEventListener("click",()=>{choose(value);notice.hidden=true;});
 let settings=document.getElementById("cookie-settings");if(!settings){settings=document.createElement("button");settings.type="button";settings.id="cookie-settings";settings.className="btn secondary";settings.textContent=words[0];(document.querySelector("footer")||document.body).appendChild(settings);}
 settings.addEventListener("click",()=>{notice.hidden=false;});
 document.addEventListener("click",e=>{
 const a=e.target.closest("a,button");if(!a)return;
 const href=a.getAttribute("href")||"";
 if(/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href))track("whatsapp_click");
 else if(href.startsWith("tel:"))track("phone_click");
 else if(href.startsWith("mailto:"))track("email_click");
 else if(/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(href))track("youtube_click");
 if(a.hasAttribute("data-hs-video"))track("video_load");
 const event=a.dataset.track;if(event&&event!=="property_view")track(event,{property:a.dataset.property});
 },true);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
enable();
})();