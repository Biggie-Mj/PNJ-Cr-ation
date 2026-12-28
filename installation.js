// Seuls les fichiers livrés avec l'application sont mis en cache.
let offlineHint='Le fichier autonome fonctionne sans connexion.'
const onlineApp=location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'
function offlineMessage(msg){
 offlineHint=msg
 if($('availability'))$('availability').textContent=msg
}
async function enableOffline(){
 if(!onlineApp)return
 const unavailable='Hors ligne non confirmé dans ce navigateur. Garde une copie JSON de ta galerie.'
 offlineMessage('Vérification du mode hors ligne…')
 try{
   if(!('serviceWorker' in navigator))return offlineMessage('Le navigateur ne permet pas la mise en cache hors ligne ici.')
   const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
   // Une ancienne version peut encore contrôler la page pendant le téléchargement.
   let timer
   const complete=async()=>{
    const active=await navigator.serviceWorker.ready
    if(!active.active)throw Error('Installation incomplète')
    const cacheName='visages:'+reg.scope+':0.8.0-preview3'
    if(!await caches.has(cacheName))return false
    const entries=await (await caches.open(cacheName)).keys()
    return entries.length===32+inkRows.length*2
   }
   const check=async()=>{
    try{
     if(await complete()){
      clearTimeout(timer)
      navigator.serviceWorker.removeEventListener('controllerchange',check)
      offlineMessage('Application et illustrations disponibles hors ligne sur cet appareil.')
     }
    }catch{offlineMessage(unavailable)}
   }
   timer=setTimeout(()=>offlineMessage(unavailable),60000)
   navigator.serviceWorker.addEventListener('controllerchange',check)
   await check()
 }catch(error){offlineMessage(unavailable+' ('+error.name+')')}
}
function helpPanel(){
 const tips=onlineApp?'Sur iPhone ou iPad, ouvre cette adresse dans Safari et utilise Partager puis Sur l’écran d’accueil. Ouvre ensuite l’icône une première fois avec Internet et vérifie ici la disponibilité hors ligne.':'Pour installer l’application, utilise sa version en ligne.'
 return '<details><summary>Installation et transfert · 0.8-preview3</summary><p id="availability">'+esc(offlineHint)+'</p><p class="space">'+tips+'</p><p>Chaque navigateur et chaque installation ont leur propre galerie. Sur le premier appareil, sauvegarde le JSON dans Fichiers. Sur le second, choisis Restaurer pour récupérer cette version complète, ou Ajouter pour conserver les fiches locales déjà présentes.</p><p class="note">Le fichier JSON contient les secrets et les portraits. Garde-le privé.</p></details>'
}
function recoveryPanel(){
 if(!db||unsafe)return ''
 return '<button class="wide space" id="rollback" hidden>Revenir à la galerie précédente</button>'
}
function prepareRecovery(){
 if(!$('rollback')||!db||unsafe)return
 const button=$('rollback')
 const req=db.transaction('galerie').objectStore('galerie').get('avantImport')
 req.onsuccess=()=>{
  const snap=req.result
  if(!snap||!button.isConnected)return
  button.hidden=false
  button.textContent='Récupérer la copie avant import · '+snap.items.length+' PNJ'
  button.onclick=()=>{
   if(!confirm('Revenir à cette copie sur cet appareil ? La galerie actuelle prendra sa place dans la copie de secours.'))return
   try{
    const before=exportData()
    hydrate(snap,snap.items,true)
    pendingCopy=before
    all=snap.items
    p=all.find(x=>x.id===snap.selected)||all[0]
    if(locales.includes(snap.context))context=snap.context
    history=[];tab=0;$('sort').selectedIndex=0;$('search').value=''
    closeBox();go('home');toast('Copie récupérée')
   }catch{toast('Copie indisponible')}
  }
 }
}
