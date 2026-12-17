(() => {
  const cfg=window.ANTIQUITE_SUPABASE_CONFIG||{};
  const setup=document.querySelector('#setup-notice'),login=document.querySelector('#login-panel'),dashboard=document.querySelector('#dashboard');
  const status=(id,msg)=>{const el=document.getElementById(id);if(el)el.textContent=msg};
  if(!cfg.url||!cfg.anonKey||!window.supabase){setup.hidden=false;return;}
  const client=window.supabase.createClient(cfg.url,cfg.anonKey);
  const esc=(v='')=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const formObject=form=>Object.fromEntries(new FormData(form).entries());
  async function showSession(){
    const {data:{user},error:userError}=await client.auth.getUser();
    if(userError||!user){login.hidden=false;dashboard.hidden=true;return;}
    const {data:role,error}=await client.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();
    if(error||role?.role!=='admin'){await client.auth.signOut();login.hidden=false;dashboard.hidden=true;status('login-status',"Ce compte n'a pas les droits administrateur.");return;}
    login.hidden=true;dashboard.hidden=false;document.querySelector('#admin-email').textContent=user.email||'Administrateur';await refresh();
  }
  async function refresh(){
    const [artists,releases,messages]=await Promise.all([
      client.from('artists').select('*').order('created_at',{ascending:false}),
      client.from('releases').select('*').order('created_at',{ascending:false}),
      client.from('contact_messages').select('*').order('created_at',{ascending:false})
    ]);
    for(const r of [artists,releases,messages])if(r.error){status('dashboard-status','Erreur de chargement : '+r.error.message);return;}
    document.querySelector('#artist-count').textContent=artists.data.length;
    document.querySelector('#release-count').textContent=releases.data.length;
    document.querySelector('#message-count').textContent=messages.data.length;
    document.querySelector('#artists-list').innerHTML=artists.data.map(x=>'<article class="admin-record"><div><strong>'+esc(x.name)+'</strong><small>'+esc(x.genre||'Genre non précisé')+' · '+esc(x.status)+'</small></div><button data-delete-artist="'+x.id+'" class="clear-button">Supprimer</button></article>').join('')||'<p class="fine">Aucun artiste enregistré.</p>';
    document.querySelector('#releases-list').innerHTML=releases.data.map(x=>'<article class="admin-record"><div><strong>'+esc(x.title)+'</strong><small>'+esc(x.artist_name)+' · '+esc(x.format)+' · '+esc(x.status)+'</small></div><button data-delete-release="'+x.id+'" class="clear-button">Supprimer</button></article>').join('')||'<p class="fine">Aucune sortie enregistrée.</p>';
    document.querySelector('#messages-list').innerHTML=messages.data.map(x=>'<article class="admin-message"><strong>'+esc(x.name)+'</strong> · <a href="mailto:'+encodeURIComponent(x.email)+'">'+esc(x.email)+'</a><small>'+esc(x.request_type)+' · '+new Date(x.created_at).toLocaleString('fr-FR')+'</small><p>'+esc(x.message)+'</p></article>').join('')||'<p class="fine">Aucun message reçu.</p>';
  }
  const resetForm=document.querySelector('#password-reset-form');
  client.auth.onAuthStateChange((event)=>{if(event==='PASSWORD_RECOVERY'){login.hidden=false;resetForm.hidden=false;dashboard.hidden=true;status('login-status','Choisissez un nouveau mot de passe.');}});
  resetForm?.addEventListener('submit',async e=>{e.preventDefault();const password=new FormData(resetForm).get('password');status('login-status','Mise à jour du mot de passe...');const {error}=await client.auth.updateUser({password});if(error){status('login-status','Mise à jour impossible : '+error.message);return;}resetForm.reset();resetForm.hidden=true;status('login-status','Mot de passe modifié. Vous pouvez vous connecter.');await client.auth.signOut();});
  document.querySelector('#reset-password')?.addEventListener('click',async()=>{
    const email=String(document.querySelector('#login-form [name="email"]').value||'').trim();
    if(!email){status('login-status','Saisissez votre adresse e-mail avant de demander un lien.');return;}
    status('login-status','Demande de réinitialisation...');
    const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+'/admin.html'});
    status('login-status',error?'Impossible d’envoyer le lien : '+error.message:'Si cette adresse correspond à un compte, un lien de réinitialisation va être envoyé.');
  });
  document.querySelector('#login-form').addEventListener('submit',async e=>{e.preventDefault();const d=formObject(e.currentTarget);status('login-status','Connexion...');const {error}=await client.auth.signInWithPassword({email:d.email,password:d.password});if(error){status('login-status','Connexion impossible : '+error.message);return;}await showSession();});
  document.querySelector('#logout-button').addEventListener('click',async()=>{await client.auth.signOut();await showSession();});
  document.querySelector('#artist-form').addEventListener('submit',async e=>{e.preventDefault();const d=formObject(e.currentTarget);['genre','bio','image_url','instagram_url','spotify_url'].forEach(k=>{if(!d[k])d[k]=null;});const {error}=await client.from('artists').insert(d);if(error){status('dashboard-status','Erreur artiste : '+error.message);return;}e.currentTarget.reset();status('dashboard-status','Artiste enregistré.');await refresh();});
  document.querySelector('#release-form-admin').addEventListener('submit',async e=>{e.preventDefault();const d=formObject(e.currentTarget);['release_date','cover_url','streaming_url','description'].forEach(k=>{if(!d[k])d[k]=null;});const {error}=await client.from('releases').insert(d);if(error){status('dashboard-status','Erreur sortie : '+error.message);return;}e.currentTarget.reset();status('dashboard-status','Sortie enregistrée.');await refresh();});
  document.addEventListener('click',async e=>{const a=e.target.closest('[data-delete-artist]'),r=e.target.closest('[data-delete-release]');if(a&&confirm('Supprimer cet artiste ?')){const {error}=await client.from('artists').delete().eq('id',a.dataset.deleteArtist);status('dashboard-status',error?error.message:'Artiste supprimé.');await refresh();}if(r&&confirm('Supprimer cette sortie ?')){const {error}=await client.from('releases').delete().eq('id',r.dataset.deleteRelease);status('dashboard-status',error?error.message:'Sortie supprimée.');await refresh();}});
  showSession();
})();