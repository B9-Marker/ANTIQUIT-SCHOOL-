(() => {
'use strict';
const en=document.documentElement.lang==='en', cfg=window.ANTIQUITE_SUPABASE_CONFIG||{}, form=document.querySelector('#contact-form');
const toggle=document.querySelector('.menu-toggle'), nav=document.querySelector('#nav');
if(toggle&&nav){
 const close=()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label',en?'Open menu':'Ouvrir le menu');toggle.textContent='☰';};
 toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?(en?'Close menu':'Fermer le menu'):(en?'Open menu':'Ouvrir le menu'));toggle.textContent=open?'×':'☰';});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){close();toggle.focus();}});
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
}
const search=document.querySelector('#release-search'), filter=document.querySelector('#release-filter'), grid=document.querySelector('#release-grid');
let cards=grid?[...grid.querySelectorAll('article')]:[], empty=null;
if(grid){empty=document.createElement('p');empty.className='fine';empty.id='release-empty-state';empty.setAttribute('role','status');empty.setAttribute('aria-live','polite');empty.hidden=true;empty.textContent=en?'No releases match your search.':'Aucune sortie ne correspond à votre recherche.';grid.insertAdjacentElement('afterend',empty);}
function filterReleases(){const q=(search?.value||'').trim().toLocaleLowerCase(en?'en':'fr'), kind=filter?.value||'all';let count=0;cards.forEach(card=>{const match=(card.dataset.title||card.textContent||'').toLocaleLowerCase(en?'en':'fr').includes(q)&&(kind==='all'||card.dataset.type===kind);card.hidden=!match;if(match)count++;});if(empty)empty.hidden=count!==0;}
search?.addEventListener('input',filterReleases);filter?.addEventListener('change',filterReleases);filterReleases();
const note=document.querySelector('#form-note'), say=m=>{if(note)note.textContent=m;};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=v=>{try{const u=new URL(String(v||''));return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}};
const db=cfg.url&&cfg.anonKey&&window.supabase?window.supabase.createClient(cfg.url,cfg.anonKey):null;
if(form){
 const honeypot=form.querySelector('[name="website"]'), widget=form.querySelector('#turnstile-widget');
 const siteKey=String(cfg.turnstileSiteKey||'').trim();
 let token='', widgetId=null, started=Date.now();
 const render=()=>{if(!siteKey||!widget||!window.turnstile||widget.dataset.ready)return;
  try{widgetId=window.turnstile.render(widget,{sitekey:siteKey,language:en?'en':'fr',action:'contact',callback:t=>token=t,'expired-callback':()=>token='','error-callback':()=>{token='';say(en?'Security check failed. Please retry.':'La vérification a échoué. Réessayez.');}});widget.dataset.ready='1';}catch(e){console.warn('Turnstile unavailable',e);}
 };
 if(siteKey){
  // The Turnstile API is loaded asynchronously; handle both load orders to avoid
  // missing its load event on fast mobile connections.
  const waitForTurnstile=()=>{if(window.turnstile){render();return;}if(Date.now()-started<10000){setTimeout(waitForTurnstile,100);}else{say(en?'Security verification could not be loaded. Please use the email contact below.':'La vérification de sécurité n’a pas pu être chargée. Utilisez le contact e-mail ci-dessous.');}};
  waitForTurnstile();
 }
 const emailFallback=p=>{const subject=encodeURIComponent((en?'Enquiry — Antiquité School / ':'Contact — Antiquité School / ')+p.request_type);
  const body=en?'Name: '+p.name+'\nEmail: '+p.email+'\nType: '+p.request_type+'\n\nMessage:\n'+p.message:'Nom : '+p.name+'\nE-mail : '+p.email+'\nType : '+p.request_type+'\n\nMessage :\n'+p.message;
  say(en?'The secure online form is not configured yet. Send the prepared email to contact the label.':'Le formulaire sécurisé n’est pas encore configuré. Envoyez le message préparé par e-mail pour contacter le label.');
  window.location.href='mailto:luqmanafrika@gmail.com?subject='+subject+'&body='+encodeURIComponent(body);
 };
 form.addEventListener('submit',async e=>{e.preventDefault();if(!form.reportValidity())return;if(honeypot?.value)return;
  if(Date.now()-started<2500){say(en?'Please take a moment before sending.':'Veuillez patienter un instant avant l’envoi.');return;}
  const v=new FormData(form),p={name:String(v.get('name')||'').trim(),email:String(v.get('email')||'').trim(),request_type:String(v.get('type')||'').trim(),message:String(v.get('message')||'').trim()};
  const btn=form.querySelector('[type=submit]');if(!db||!siteKey||!token){emailFallback(p);return;}
  if(btn)btn.disabled=true;say(en?'Sending securely…':'Envoi sécurisé…');
  try{const {data,error}=await db.functions.invoke('submit-contact',{body:{...p,token,website:honeypot?.value||''}});
   if(error||!data?.ok)throw error||new Error(data?.error||'Submission failed');
   form.reset();token='';if(window.turnstile&&widgetId!==null)window.turnstile.reset(widgetId);started=Date.now();
   say(en?'Thank you. Your enquiry has been sent securely.':'Merci ! Votre demande a été transmise de manière sécurisée.');
  }catch(err){
   console.error('Contact submission failed',err);
   // Turnstile tokens are single-use: clear and renew after any failed attempt.
   token='';
   if(window.turnstile&&widgetId!==null){try{window.turnstile.reset(widgetId);}catch(resetError){console.warn('Turnstile reset failed',resetError);}}
   say(en?'Secure delivery is unavailable. Please try again or email luqmanafrika@gmail.com.':'L’envoi sécurisé est indisponible. Réessayez ou écrivez à luqmanafrika@gmail.com.');
  }
  finally{if(btn)btn.disabled=false;}
 });
}
if(!db)return;
async function loadArtists(){const el=document.querySelector('#artist-grid');if(!el)return;try{const {data,error}=await db.from('artists').select('name,genre,bio,image_url,instagram_url,spotify_url').eq('status','published').order('created_at',{ascending:false});if(error)throw error;if(!data?.length)return;el.innerHTML=data.map(a=>{const image=safeUrl(a.image_url),ig=safeUrl(a.instagram_url),sp=safeUrl(a.spotify_url);return '<article class="artist-card"><div class="artist-art artist-a">'+(image?'<img class="artist-photo" src="'+esc(image)+'" alt="'+esc(a.name)+'" loading="lazy">':'<span>AS✳</span>')+'</div><div class="artist-info"><span class="tag">'+esc(a.genre||(en?'ANTIQUITÉ SCHOOL ARTIST':'ARTISTE ANTIQUITÉ SCHOOL'))+'</span><h3>'+esc(a.name)+'</h3><p>'+esc(a.bio||(en?'Official Antiquité School artist profile.':'Profil officiel Antiquité School.'))+'</p>'+(ig?'<a class="under-link" href="'+esc(ig)+'" target="_blank" rel="noopener noreferrer">Instagram ↗</a>':'')+(sp?'<a class="under-link" href="'+esc(sp)+'" target="_blank" rel="noopener noreferrer">'+(en?'Listen ↗':'Écouter ↗')+'</a>':'')+'</div></article>';}).join('');}catch(e){console.warn('Artists query failed; static content retained.',e);}}
async function loadReleases(){if(!grid)return;try{const {data,error}=await db.from('releases').select('title,artist_name,format,release_date,cover_url,streaming_url,description').eq('status','published').order('release_date',{ascending:false});if(error)throw error;if(!data?.length)return;grid.innerHTML=data.map(r=>{const cover=safeUrl(r.cover_url),link=safeUrl(r.streaming_url),date=r.release_date?new Date(r.release_date+'T00:00:00').toLocaleDateString(en?'en-GB':'fr-FR'):'';return '<article data-title="'+esc(r.title+' '+r.artist_name)+'" data-type="'+esc(r.format)+'"><div class="cover release-cover">'+(cover?'<img src="'+esc(cover)+'" alt="'+esc(en?'Cover for ':'Pochette de ')+esc(r.title)+'" loading="lazy">':'<b>'+esc(r.title)+'</b>')+'</div><h3>'+esc(r.title)+'</h3><p><strong>'+esc(r.artist_name)+'</strong>'+(r.description?' — '+esc(r.description):'')+'</p><span class="release-type">'+esc(String(r.format||'').toUpperCase())+(date?' · '+esc(date):'')+'</span>'+(link?'<p><a class="under-link" href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">'+(en?'Listen ↗':'Écouter ↗')+'</a></p>':'')+'</article>';}).join('');cards=[...grid.querySelectorAll('article')];filterReleases();}catch(e){console.warn('Releases query failed; static content retained.',e);}}
loadArtists();loadReleases();
})();