const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('#nav');toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'×':'☰'});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.textContent='☰'}));document.querySelector('#contact-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget),subject=encodeURIComponent('Contact — Antiquité School / '+f.get('type')),body=encodeURIComponent('Nom : '+f.get('name')+'\nE-mail : '+f.get('email')+'\nType : '+f.get('type')+'\n\nMessage :\n'+f.get('message'));document.querySelector('#form-note').textContent='Votre application e-mail va s’ouvrir avec le message prérempli.';window.location.href='mailto:contact@antiquiteschool.com?subject='+subject+'&body='+body;});
const search=document.querySelector('#release-search'),filter=document.querySelector('#release-filter'),releaseCards=[...document.querySelectorAll('#release-grid article')];function filterReleases(){const q=(search?.value||'').toLocaleLowerCase('fr'),kind=filter?.value||'all';releaseCards.forEach(card=>{const matches=(card.dataset.title||'').toLocaleLowerCase('fr').includes(q)&&(kind==='all'||card.dataset.type===kind);card.hidden=!matches;});}search?.addEventListener('input',filterReleases);filter?.addEventListener('change',filterReleases);
const planKey='antiquite-school-release-planner-v1',planForm=document.querySelector('#release-form'),planList=document.querySelector('#planning-list');function loadPlan(){try{return JSON.parse(localStorage.getItem(planKey)||'[]')}catch{return []}}function savePlan(items){localStorage.setItem(planKey,JSON.stringify(items));renderPlan()}function renderPlan(){const items=loadPlan();if(!items.length){planList.innerHTML='<p class="fine">Aucun projet enregistré sur cet appareil.</p>';return;}planList.innerHTML='';items.forEach((item,index)=>{const row=document.createElement('div');row.className='plan-item';const title=document.createElement('strong');title.textContent=item.title+' — '+item.artist;const format=document.createElement('span');format.textContent=item.format;const date=document.createElement('span');date.textContent=item.date||'Date à fixer';const status=document.createElement('span');status.textContent=item.status;const remove=document.createElement('button');remove.type='button';remove.textContent='Supprimer';remove.addEventListener('click',()=>{const next=loadPlan();next.splice(index,1);savePlan(next)});row.append(title,format,date,status,remove);planList.append(row);});}planForm?.addEventListener('submit',e=>{e.preventDefault();const data=new FormData(planForm),item={title:String(data.get('title')).trim(),artist:String(data.get('artist')).trim(),format:data.get('format'),date:data.get('date'),status:data.get('status')};if(!item.title||!item.artist)return;const items=loadPlan();items.push(item);savePlan(items);planForm.reset()});document.querySelector('#clear-plan')?.addEventListener('click',()=>{if(confirm('Effacer tous les projets enregistrés sur cet appareil ?')){localStorage.removeItem(planKey);renderPlan()}});renderPlan();

/* Supabase: formulaire de contact et contenus publics publiés. */
(async()=>{
 const cfg=window.ANTIQUITE_SUPABASE_CONFIG||{};
 if(!cfg.url||!cfg.anonKey||!window.supabase)return;
 const db=window.supabase.createClient(cfg.url,cfg.anonKey);
 const esc=v=>String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); const safeUrl=v=>{try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
 const form=document.querySelector('#contact-form');
 form?.addEventListener('submit',async e=>{
   e.preventDefault();e.stopImmediatePropagation();
   const f=new FormData(form),note=document.querySelector('#form-note');
   note.textContent='Envoi de votre message...';
   const {error}=await db.from('contact_messages').insert({name:String(f.get('name')).trim(),email:String(f.get('email')).trim(),request_type:String(f.get('type')),message:String(f.get('message')).trim()});
   if(error){note.textContent='Envoi impossible : '+error.message;return;}
   note.textContent='Merci ! Votre message a bien été transmis à Antiquité School.';form.reset();
 },true);
 try{
  const {data:artists}=await db.from('artists').select('name,genre,bio,image_url,instagram_url,spotify_url').eq('status','published').order('created_at',{ascending:false});
  if(artists?.length){
   const grid=document.querySelector('#artist-grid');
   grid.innerHTML=artists.map(a=>'<article class="artist-card"><div class="artist-art artist-a">'+(safeUrl(a.image_url)?'<img src="'+esc(safeUrl(a.image_url))+'" alt="'+esc(a.name)+'" loading="lazy">':'<span>AS✳</span>')+'</div><div class="artist-info"><span class="tag">'+esc(a.genre||'ARTISTE ANTIQUITÉ SCHOOL')+'</span><h3>'+esc(a.name)+'</h3><p>'+esc(a.bio||'Profil officiel Antiquité School.')+'</p>'+(safeUrl(a.instagram_url)?'<a class="under-link" href="'+esc(safeUrl(a.instagram_url))+'" target="_blank" rel="noopener">Instagram ↗</a>':'')+(safeUrl(a.spotify_url)?'<a class="under-link" href="'+esc(safeUrl(a.spotify_url))+'" target="_blank" rel="noopener">Écouter ↗</a>':'')+'</div></article>').join('');
  }
  const {data:releases}=await db.from('releases').select('title,artist_name,format,release_date,cover_url,streaming_url,description').eq('status','published').order('release_date',{ascending:false});
  if(releases?.length){
   const grid=document.querySelector('#release-grid');
   grid.innerHTML=releases.map(x=>'<article data-title="'+esc(x.title+' '+x.artist_name)+'" data-type="'+esc(x.format)+'"><div class="cover c1">'+(safeUrl(x.cover_url)?'<img src="'+esc(safeUrl(x.cover_url))+'" alt="Pochette '+esc(x.title)+'" loading="lazy">':'<b>'+esc(x.title)+'</b>')+'</div><h3>'+esc(x.title)+'</h3><p>'+esc(x.artist_name)+(x.description?' — '+esc(x.description):'')+'</p><span class="release-type">'+esc(x.format.toUpperCase())+(x.release_date?' · '+new Date(x.release_date+'T00:00:00').toLocaleDateString('fr-FR'):'')+'</span>'+(safeUrl(x.streaming_url)?'<p><a class="under-link" href="'+esc(safeUrl(x.streaming_url))+'" target="_blank" rel="noopener">Écouter ↗</a></p>':'')+'</article>').join('');
   releaseCards.splice(0,releaseCards.length,...grid.querySelectorAll('article'));filterReleases();
  }
 }catch(err){console.warn('Antiquité School public data:',err);}
})();
