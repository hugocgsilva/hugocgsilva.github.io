/* Form details stay out of URLs on this site and out of Analytics. */
document.querySelectorAll('[data-contact-form]').forEach(form=>form.addEventListener('submit',event=>{
 event.preventDefault();
 if(!form.reportValidity())return;
 const lines=[...form.querySelectorAll('input,select,textarea')].filter(el=>el.name).map(el=>(form.querySelector('label[for="'+el.id+'"]')?.textContent.trim()||el.name)+': '+el.value);
 location.href='mailto:silva.hugo@iadportugal.pt?subject='+encodeURIComponent(document.title)+'&body='+encodeURIComponent(lines.join('\n'));
}));
