const engine=Visages({groups,banks,rep})
const {pool,assign}=engine
let pendingCopy=null
let context='Camp du Dernier Feu',ready=false,db=null,lastRead=0,unsafe=false,blocked=false
function stateLabel(msg,fail=false){
  $('state').textContent=msg;$('state').classList.toggle('red',fail)
  if($('storage'))$('storage').textContent=msg
}
function remember(){
  if(!db||!ready||unsafe)return
  const copy=pendingCopy;pendingCopy=null
  const snapshot={portraitSet:2,all,context,selected:p?.id,journal,companies,ties,weights:Object.fromEntries(engine.populations)}
  try{
    const tx=db.transaction('galerie','readwrite'), store=tx.objectStore('galerie')
    const get=store.get('version04')
    get.onsuccess=()=>{
      if((get.result||0)!==lastRead){unsafe=true;stateLabel('Changements dans un autre onglet. Exporte avant de recharger.',true);tx.abort();return}
      if(copy)store.put(copy,'avantImport')
      store.put(snapshot,'local04');store.put(lastRead+1,'version04')
    }
    tx.oncomplete=()=>{lastRead++;if(copy)prepareRecovery();if(!unsafe)stateLabel('Enregistré sur cet appareil')}
    tx.onabort=()=>{if(!unsafe){unsafe=true;stateLabel('Échec de sauvegarde. Exporte la galerie.',true)}}
  }catch{unsafe=true;stateLabel('Stockage indisponible. Exporte la galerie.',true)}
}
function openDB(){
  return new Promise((ok,no)=>{
    const req=indexedDB.open('Visages-PNJ-alpha',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('galerie')
    req.onerror=no;req.onblocked=no
    req.onsuccess=()=>{
      db=req.result
      db.onversionchange=()=>{unsafe=true;db.close();stateLabel('Recharge cette version après export.',true)}
      const t=db.transaction('galerie'),s=t.objectStore('galerie'),g=s.get('local04'),legacy=s.get('local'),v=s.get('version04')
      t.oncomplete=()=>{lastRead=v.result||0;ok(g.result??legacy.result)}
      t.onabort=no
    }
  })
}
async function boot(){
  try{
    let snap=await openDB()
    if(snap){hydrate(snap,snap.all,true);all=snap.all;context=snap.context;p=all.find(x=>x.id===snap.selected)||all[0]}
    stateLabel('Sauvegarde locale active')
  }catch{unsafe=true;stateLabel('Mémoire temporaire · exporter avant de quitter',true)}
  ready=true
  document.querySelectorAll('header button,aside button').forEach(x=>x.disabled=false)
  render()
}
function buildNPC(o){
  const q=engine.generate(o,all)
  q.id=id();q.touch=Date.now();q.status=o.deep?'En préparation':'Ébauche'
  if(o.name?.trim()){q.name=o.name.trim();q.lock.name=true}
  if(all.some(v=>engine.canon(v.name)===engine.canon(q.name))&&!confirm('Ce nom existe déjà dans la galerie. Conserver cet homonyme ?'))return
  context=q.GEO;proposals=[]
  add(q)
}
function newNpc(){
  if(!ready)return
  try{buildNPC({place:context})}catch(e){toast(e.message)}
}
function create(){
  const auto='Automatique'
  show('Créer sur mesure',`<label>Lieu actuel<select id="place">${opt(locales,context)}</select></label>
  <div class="row"><label class="grow">Peuple<select id="gp" onchange="milieux()">${opt([auto,...Object.keys(groups)])}</select></label>
  <label class="grow">Prénom<select id="sx">${opt([auto,'Féminin','Masculin'])}</select></label></div>
  <label>Milieu culturel<select id="mil" onchange="hint()"></select></label><small id="repere"></small>
  <label>Métier<input id="filter" type="search" placeholder="Filtrer les 500 métiers" oninput="jobs()"><select id="met"></select></label>
  <div class="row"><label class="grow">Attitude<select id="stance">${opt([auto,'Amicale','Indifférente','Hostile'])}</select></label><label class="grow">Étape de vie<select id="life">${opt([auto,'Jeune adulte','Adulte','Âge mûr','Ancien'])}</select></label></div>
  <label>Thème<select id="th">${opt([auto,...themes])}</select></label>
  <label>Nom libre, facultatif<input id="nom" placeholder="Tirage culturel par défaut"></label>
  <label>Référence de tirage, facultative<input id="seed" placeholder="Ex. Auberge-17" maxlength="64"></label>
  <small>La même référence reproduit le tirage avec les mêmes choix et la même galerie initiale.</small>
  <p class="red" role="alert" id="invalid"></p><button class="green wide space" onclick="custom(true)">Préparer une fiche détaillée</button><button class="wide" onclick="custom(false)">Créer une fiche express</button>`)
  milieux();jobs()
}
function jobs(){
  const matches=banks.MET.filter(x=>norm(x.join(' ')).includes(norm($('filter').value)))
  $('met').innerHTML='<option value="">Automatique</option>'+matches.map(x=>'<option value="'+x[0]+'">'+esc(x[1])+'</option>').join('')
  if($('filter').value&&matches.length)$('met').selectedIndex=1
}
function choice(id){return $(id).selectedIndex>0?$(id).value:undefined}
function milieux(){
  $('mil').innerHTML=opt(['Automatique',...new Set((groups[choice('gp')]||[]).map(x=>x[0]))]);hint()
}
function hint(){$('repere').textContent=rep.find(x=>x[0]===choice('gp')&&x[3]===choice('mil'))?.[5]||''}
function custom(deep){
  try{
    if($('filter').value.trim()&&$('met').options.length===1)throw Error('Aucun métier ne correspond à cette recherche.')
    buildNPC({stance:choice('stance'),age:choice('life'),place:$('place').value,group:choice('gp'),origin:choice('mil'),job:$('met').value,theme:choice('th'),sex:choice('sx'),seed:$('seed').value.trim(),name:$('nom').value,deep})
    if(deep&&!$('modal').open){tab=1;render()}
  }catch(e){$('invalid').textContent=e.message}
}
function naming(group,sex,milieu){return engine.naming(group,sex,milieu,all)}
function roll(k){
  if(p.lock[k])return toast('Champ fixé dans Préparer')
  try{
    if(k==='name'){
      let g=Object.hasOwn(groups,p.group)?p.group:'Humain'
      let next=naming(g,p.sex,groups[g].some(x=>x[0]===p.origin)?p.origin:null)
      save();Object.assign(p,next)
    }else{
      let row=engine.select(k,p,all,engine.picker(Math.random()))
      if(!row||row[1]===p[k])return toast('Pas d’autre proposition compatible. Ouvre la banque pour choisir.')
      save();assign(p,k,row)
    }
    refresh()
  }catch(e){toast(e.message)}
}
function enrich(){
  save()
  engine.complete(p,all,engine.picker(p.seed+'-suite'),'basic')
  engine.complete(p,all,engine.picker(p.seed+'-suite2'))
  if(p.status==='Ébauche')p.status='En préparation'
  refresh();toast('Champs libres complétés')
}
function realign(){
  save()
  for(let k of Object.keys(p.refs)){
    if(p.lock[k]||!banks[k])continue
    if(!pool(k,p).some(x=>x[0]===p.refs[k])){
      let entry=engine.select(k,p,all,engine.picker(Math.random()))
      if(entry)assign(p,k,entry)
      else{delete p.refs[k];delete p[k]}
    }
  }
  refresh()
}
function warnings(){
 const issues=engine.check(p)
 if(!issues.length)return ''
 return '<div class="card secret space"><b>Points à vérifier</b><p>'+issues.map(esc).join('<br>')+'</p><button class="space" onclick="realign()">Réajuster les tirages non fixés</button><small>Les choix manuels fixés restent prioritaires.</small></div>'
}
function toggle(k){
 if(p.lock[k])return toast('Déverrouille ce champ dans Préparer')
 edit(k)
}
function showStats(){
 const profile=engine.byID.get(p.refs.PR),met=engine.byID.get(p.refs.MET)
 return '<div class="space card"><strong>Profil maison</strong><p>'+esc(p.PR||'À déterminer')+'</p><small>'+esc(profile?.[2])+'</small>'+(met?'<div class="space"><span class="cap">Ressource professionnelle</span><p>'+esc(met[2].split(' · ')[3])+'</p></div>':'')+'</div>'
}
function duplicate(){
 let q=JSON.parse(JSON.stringify(p));delete q.team;delete q.duty
 Object.assign(q,{name:p.name+' · variante',star:false,id:id(),touch:Date.now(),arch:false,status:'Ébauche',log:[]})
 add(q)
}
function picture(){
 show('Portrait',`<button class="gold wide" onclick="inkOpen(p)">Parcourir les ${inkRows.length} portraits peints</button>${inkCurrent(p)?'<button class="wide" onclick="inkRestore()">Rétablir le portrait précédent</button>':''}${albums()}<label>Photo personnelle · recadrage carré<input type="file" id="photoFile" accept="image/*"></label><p class="red" id="photoErr"></p><button class="wide" onclick="save();delete p.artId;delete p.photo;delete p.folio;closeBox();refresh()">Portrait automatique</button>`)
 $('photoFile').onchange=async e=>{
   const f=e.target.files[0];if(!f)return
   const url=URL.createObjectURL(f),person=p
   try{
     if(f.size>25000000||/svg/i.test(f.type))throw Error()
     const im=new Image();im.src=url;await im.decode()
     const c=document.createElement('canvas'),s=Math.min(im.width,im.height);c.width=c.height=Math.min(640,s)
     c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,c.width,c.height)
     if(person!==p||!$('photoFile')||!$('modal').open)return
     save();delete p.artId;p.photo=c.toDataURL('image/jpeg',.84);closeBox();refresh()
   }catch{if($('photoErr'))$('photoErr').textContent='Essaie une photo JPEG ou PNG de moins de 25 Mo.'}
   finally{URL.revokeObjectURL(url)}
 }
}
function badges(){return '<div class="row wrap tools"><button onclick="picture()">'+((inkCurrent(p)||p.photo)?'Portrait':'＋ Portrait')+'</button><button onclick="duplicate()">Dupliquer</button><button onclick="undo()" '+(history.length?'':'disabled')+'>Annuler</button><button onclick="settings()">Sauvegarde</button></div>'}
