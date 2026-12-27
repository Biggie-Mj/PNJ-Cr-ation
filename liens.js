const parties=Collectifs(engine,{groups,banks})
let companies=[],ties=[],draft=null,activeTeam='',previousTie=null
const members=c=>all.filter(x=>x.team===c.id)
const companyOf=q=>companies.find(c=>c.id===q.team)
const persons=()=>Object.keys(groups).sort((a,b)=>a.localeCompare(b,'fr'))
const optionsFor=(arr,selected)=>arr.map((x,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+esc(x)+'</option>').join('')
function encounterTools(){
 return `<div class="encounter"><button onclick="groupForm()" class="duo">${sigil(0)}<span>Créer un groupe<small>Famille, patrouille, expédition…</small></span>${ico('next')}</button><button onclick="population()" class="duo">${sigil(1)}<span>Population<small>${esc(context)}</small></span>${ico('next')}</button></div>`
}
function groupForm(prior={}){
 const sizes=[6,5,5,6,12,10,20,7]
 show('Créer un groupe',`<label>Composition<select id="teamKind">${optionsFor(parties.crews.map(x=>x[0]),prior.type||0)}</select></label>
 <div class="row"><label class="grow">Lieu<select id="teamPlace">${opt(locales,prior.place||context)}</select></label>
 <label style="width:90px">Effectif<input id="size" type="number" min="2" max="20" inputmode="numeric" value="${prior.count||6}"></label></div>
 <label>Peuple<select id="teamGroup"><option value="">Population du lieu</option>${opt(persons(),prior.group)}</select></label><small id="familyHint"></small>
 <label>Nom du groupe<input id="teamTitle" placeholder="Proposé automatiquement" maxlength="100" value="${esc(prior.name)}"></label>
 <label>Référence de tirage<input id="teamSeed" placeholder="Facultatif" maxlength="60" value="${esc(prior.seed)}"></label>
 <p class="red" id="teamError" role="alert"></p>
 <button class="green wide space" id="generateTeam">Prévisualiser le groupe</button><small>De 2 à 20 fiches. Rien n’est ajouté avant validation.</small>`)
 function hint(){ $('familyHint').textContent=$('teamKind').selectedIndex===1?'Même peuple, même milieu et même nom de famille, de clan ou d’unité.':'Chaque membre reçoit son propre métier, un rôle et des liens.' }
 $('teamKind').onchange=()=>{$('size').value=sizes[$('teamKind').selectedIndex];hint()}
 hint()
 $('generateTeam').onclick=()=>previewTeam({type:$('teamKind').selectedIndex,count:Number($('size').value),place:$('teamPlace').value,group:$('teamGroup').value,name:$('teamTitle').value.trim(),seed:$('teamSeed').value.trim()||id().slice(-9)})
}
function previewTeam(o){
 try{
   const result=parties.batch(o,all)
   draft={o,...result}
   distinguish(draft.people)
   let name=o.name||draft.title+' · '+o.place
   if(!o.name&&companies.some(c=>c.name===name))name+=' · '+o.seed.slice(-4)
   show('Aperçu du groupe',`<div class="cap">${esc(draft.place)} · ${esc(draft.theme)} · ${o.count} PNJ</div>
    <label>Nom<input id="crewName" maxlength="120" value="${esc(name)}"></label>
    <label>Objectif commun<textarea id="crewGoal">${esc(draft.goal)}</textarea></label>
    <label>Tension · MJ<textarea id="crewProblem">${esc(draft.problem)}</textarea></label>
    <div class="row wrap"><button class="green" id="commitCrew" onclick="commitTeam()">Ajouter les ${o.count} PNJ</button><button onclick="previewTeam({...draft.o,seed:id().slice(-9),name:$('crewName').value.trim()})">↻ Relancer</button><button onclick="groupForm(draft.o)">Modifier</button></div>
    <p id="teamError" class="red"></p><p class="note">Déplie un membre pour voir ses intentions et ses liens. Tirage ${esc(o.seed)}.</p>
    ${draft.people.map((q,i)=>`<details class="previewMember"><summary>${thumb(q,'med')}<span>${esc(q.name)}<small>${esc(q.MET)} · ${esc(q.group)}</small></span></summary>
    <p>${esc(q.MOT)}</p>${draft.links.filter(e=>e.a===i||e.b===i).map(e=>'<p class="note">'+esc(parties.types[e.type][e.a===i?1:2]+' '+draft.people[e.a===i?e.b:e.a].name)+' · '+esc(e.note)+'</p>').join('')}</details>`).join('')}`)
 }catch(err){$('teamError').textContent=err.message}
}
function commitTeam(){
 const name=$('crewName').value.trim(),goal=$('crewGoal').value.trim(),problem=$('crewProblem').value.trim()
 if(!name||!goal||!problem){$('teamError').textContent='Précise le nom, l’objectif et la tension.';return}
 const c={id:id(),name,goal,problem,type:draft.title,place:draft.place,seed:draft.seed}
 draft.people.forEach((q,i)=>{
   Object.assign(q,{id:id(),team:c.id,touch:Date.now()-i,PRO:problem})
   if(i===0)q.MOT=goal
 })
 previousTie=null;companies.unshift(c)
 for(const edge of draft.links)ties.push({...edge,a:draft.people[edge.a].id,b:draft.people[edge.b].id,note:edge.note===draft.problem?problem:edge.note})
 all.unshift(...draft.people)
 context=c.place
 p=draft.people[0];history=[];proposals=[];draft=null
 activeTeam=c.id;scope='all';$('sort').selectedIndex=0;$('search').value=''
 go('gallery');toast('Groupe ajouté à la galerie')
}
function teamToolbar(){
 const c=companies.find(c=>c.id===activeTeam)
 $('crews').innerHTML=`<div class="row wrap"><select id="teamFilter" class="grow" onchange="chooseTeam(this.value)" aria-label="Filtrer par groupe"><option value="">Tous les groupes</option>${companies.map((x,i)=>'<option value="'+i+'" '+(c===x?'selected':'')+'>'+esc(x.name)+' ('+members(x).length+')</option>').join('')}</select><button onclick="groupForm()">＋ Groupe</button></div>`+(c?teamBanner(c,true):'')
}
function chooseTeam(v){
 activeTeam=v===''?'':companies[Number(v)].id
 scope='all';$('sort').selectedIndex=0;$('search').value='';gallery()
}
function teamBanner(c,fromGallery=false){
 const i=companies.indexOf(c)
 return `<div class="card coalition"><div class="cap">${esc(c.type)} · ${esc(c.place)}</div><h3>${esc(c.name)}</h3><p>${esc(c.goal)}</p><p class="gm"><b>Tension MJ</b> · ${esc(c.problem)}</p><div class="row wrap">
 ${!fromGallery?'<button onclick="chooseTeam('+i+')">Voir le groupe</button>':''}
 <button onclick="teamEdit(${i})">Modifier le groupe</button><button onclick="out(members(companies[${i}]))">Cockpit · ${members(c).length} PNJ</button></div></div>`
}
function teamEdit(i){
 const c=companies[i]
 show('Modifier le groupe',`<label>Nom<input id="cn" value="${esc(c.name)}" maxlength="120"></label><label>Objectif<textarea id="cg">${esc(c.goal)}</textarea></label><label>Tension<textarea id="cp">${esc(c.problem)}</textarea></label><small>Les champs individuels qui reprennent encore le texte d’origine seront mis à jour.</small><button class="green wide space" id="saveTeam">Enregistrer</button>`)
 $('saveTeam').onclick=()=>{
   const name=$('cn').value.trim(),goal=$('cg').value.trim(),problem=$('cp').value.trim()
   if(!name||!goal||!problem)return
   for(const q of members(c)){
     if(q.PRO===c.problem)q.PRO=problem
     if(q.MOT===c.goal)q.MOT=goal
   }
   for(const e of ties)if(members(c).some(q=>q.id===e.a)&&e.note===c.problem)e.note=problem
   Object.assign(c,{name,goal,problem});previousTie=null;history=[];closeBox();render()
 }
}
function ownEdges(){return ties.filter(e=>e.a===p.id||e.b===p.id)}
function network(){
 const c=companyOf(p),rows=ownEdges()
 return `<button class="wide bannerChip" onclick="openBook('map')">${ico('people')} Carte des relations ${ico('next')}</button>${c?teamBanner(c):''}<div class="section-title"><h2>Relations</h2><i></i><button class="green" onclick="bond()">＋ Relier</button></div>
 ${rows.length?rows.map(e=>{
   const outgoing=e.a===p.id,peer=all.find(x=>x.id===(outgoing?e.b:e.a))
   if(!peer)return ''
   return `<div class="card bond"><div class="row"><button class="person grow" onclick="use(roster()[${all.indexOf(peer)}])">${thumb(peer,'med')}<span><small>${esc(parties.types[e.type][outgoing?1:2])}</small>${esc(peer.name)}${peer.arch?' · Archive':''}</span></button><button onclick="bond(${ties.indexOf(e)})">Modifier</button></div><p>${esc(e.note)}</p></div>`
 }).join(''):'<p class="note">Aucun lien avec un autre personnage. Relie cette fiche à un PNJ de ta galerie.</p>'}
 ${previousTie?'<button class="space" onclick="restoreTie()">Annuler la dernière modification des liens</button>':''}`
}
function bond(index=-1){
 const e=ties[index]
 const candidates=all.filter(q=>q!==p).sort((a,b)=>a.name.localeCompare(b.name,'fr'))
 if(!candidates.length){show('Relations','<p>Crée un second personnage pour les relier.</p><button class="green wide space" onclick="create()">Créer un PNJ</button>');return}
 const peer=e&&candidates.find(q=>q.id===(e.a===p.id?e.b:e.a))
 show('Relation entre PNJ',`<div class="cap">${esc(p.name)}</div>
 <label>Autre personnage<select id="peer" ${e?'disabled':''}>${optionsFor(candidates.map(x=>x.name+' · '+(x.MET||x.GEO||'PNJ')),candidates.indexOf(peer))}</select></label>
 <label>Type de lien<select id="kind">${optionsFor(parties.types.map(x=>x[0]),e?.type)}</select></label>
 <button id="swap">⇄ Inverser le sens</button><div class="card space" id="sentence"></div>
 <label>Détail partagé · MJ<textarea id="reason" placeholder="Ce qui les unit ou les oppose…">${esc(e?.note)}</textarea></label>
 <p id="bondError" class="red"></p><div class="row wrap"><button id="saveTie" class="green">Enregistrer le lien</button>${e?'<button class="red" id="deleteTie">Supprimer le lien</button>':''}</div>`)
 let reverse=e&&e.b===p.id
 const pair=()=>{let a=[p,candidates[$('peer').selectedIndex]];return reverse?a.reverse():a}
 function sentence(){
   const [a,b]=pair(),t=parties.types[$('kind').selectedIndex]
   $('sentence').textContent=a.name+' '+t[1].toLowerCase()+' '+b.name+'. '+b.name+' '+t[2].toLowerCase()+' '+a.name+'.'
 }
 sentence();$('swap').onclick=()=>{reverse=!reverse;sentence()};$('kind').onchange=$('peer').onchange=sentence
 function finish(next){previousTie=ties;ties=next;closeBox();refresh()}
 $('saveTie').onclick=()=>{
   const [a,b]=pair(),type=$('kind').selectedIndex
   if(ties.some(x=>x!==e&&x.type===type&&[x.a,x.b].includes(a.id)&&[x.a,x.b].includes(b.id))){$('bondError').textContent='Ce lien existe déjà.';return}
   finish([{a:a.id,b:b.id,type,note:$('reason').value.trim()},...ties.filter(x=>x!==e)])
 }
 if(e)$('deleteTie').onclick=()=>finish(ties.filter(x=>x!==e))
}
function restoreTie(){ties=previousTie;previousTie=null;refresh()}

function population(region=false){
 const loc=banks.GEO.find(x=>x[1]===context),area=engine.zone(context,region),d=engine.distribution(context,region)
 const selected=d.source===area,regionName=loc[2],listNames=persons().sort((a,b)=>(d.weights[b]||0)-(d.weights[a]||0))
 const higher=region&&engine.populations.has(loc[0])
 show('Population',`<div class="row"><button id="atPlace" class="grow ${region?'':'green'}">${esc(context)}</button><button id="inZone" class="grow ${region?'green':''}">${esc(regionName)}</button></div>
 <p class="note">${region?'Territoire · '+banks.GEO.filter(x=>x[2]===regionName).length+' lieux.': 'Lieu · Prioritaire sur le territoire.'} ${selected?'Réglage personnel.':d.source?'Réglage hérité du territoire.':'Répartition proposée.'} ${higher?'Le lieu actif conserve sa propre règle.':''}</p>
 <small>Poids de 0 à 1 000. Avec 3 et 1, les chances sont de 75 % et 25 %. Un choix explicite de peuple reste prioritaire.</small>
 <div class="row space"><input type="search" class="grow" id="findRace" placeholder="Chercher un peuple…" aria-label="Chercher un peuple"><button id="emptyOdds">Tout à zéro</button></div>
 <div class="weights" id="weights">${listNames.map((x,i)=>`<label class="weight"><span>${esc(x)}</span><input id="w${i}" value="${d.weights[x]||0}" type="number" step="1" min="0" max="1000" inputmode="numeric"><output id="pc${i}"></output></label>`).join('')}</div>
 <div id="weightInfo" class="note" role="status"></div><div class="row wrap"><button class="green" id="applyOdds">Appliquer</button><button id="resetOdds">${region?'Réglages initiaux':'Hériter du territoire'}</button></div>`)
 let dirty=false
 const values=()=>Object.fromEntries(listNames.map((name,i)=>[name,$('w'+i).valueAsNumber]))
 function update(){
    const a=Object.values(values()),total=a.reduce((s,n)=>s+n,0),ok=total>0&&a.every(x=>Number.isInteger(x)&&x>=0&&x<=1000)
    $('applyOdds').disabled=!ok
    $('weightInfo').textContent=ok?a.filter(x=>x>0).length+(a.filter(x=>x>0).length===1?' peuple actif':' peuples actifs')+' · Total des poids '+total:'Renseigne au moins un poids positif et vérifie les valeurs.'
    a.forEach((v,i)=>{const pct=v/total*100;$('pc'+i).textContent=ok&&v?(pct<.1?'< 0,1':pct.toLocaleString('fr-FR',{maximumFractionDigits:1}))+' %':'—'})
 }
 update()
 $('weights').oninput=()=>{dirty=true;update()}
 $('emptyOdds').onclick=()=>{dirty=true;listNames.forEach((x,i)=>$('w'+i).value=0);update()}
 $('findRace').oninput=()=>listNames.forEach((x,i)=>$('w'+i).parentElement.hidden=!norm(x).includes(norm($('findRace').value)))
 function commit(w){engine.setWeights(area,w);closeBox();proposals=[];render();toast('Répartition enregistrée')}
 $('applyOdds').onclick=()=>commit(values())
 $('resetOdds').onclick=()=>{if(confirm('Supprimer la règle personnalisée de cette zone ?'))commit(null)}
 function swap(v){if(v!==region&&(!dirty||confirm('Quitter sans enregistrer ces poids ?')))population(v)}
 $('atPlace').onclick=()=>swap(false);$('inZone').onclick=()=>swap(true)
}
function exportData(){
 return {format:'visages',version:3,portraitSet:2,selected:p?.id,journal,items:all,context,companies,ties,weights:Object.fromEntries(engine.populations)}
}
function hydrate(d,roster,replace){
 // Construire une copie et contrôler les références avant tout changement de galerie.
 const ids=new Set(roster.map(x=>x.id)),existing=new Set(replace?[]:all.map(x=>x.id))
 const teams=replace?[]:companies.slice(),edges=replace?[]:ties.slice()
 const teamIds=new Set(teams.map(x=>x.id))
 const src=d.companies||[],connections=d.ties||[]
 if(!Array.isArray(src)||!Array.isArray(connections))throw Error('Groupes invalides')
 for(const record of src){
   if(!record||!['id','name','goal','problem','type','place','seed'].every(k=>typeof record[k]==='string')||!record.id)throw Error('Groupe illisible')
   if(teamIds.has(record.id)){if(replace)throw Error('Identifiant de groupe en double');continue}
   if(roster.some(x=>x.team===record.id)){
    const {id,name,goal,problem,type,place,seed}=record
    teams.push({id,name,goal,problem,type,place,seed});teamIds.add(id)
   }
 }
 if(roster.some(x=>x.team&&!teamIds.has(x.team)))throw Error('Groupe introuvable')
 for(const line of connections){
   const {a,b,type,note}=line
   if(!ids.has(a)||!ids.has(b)||a===b||!Number.isInteger(type)||!parties.types[type]||typeof note!=='string')throw Error('Lien illisible')
   if(existing.has(a)&&existing.has(b))continue
   if(!edges.some(x=>x.type===type&&[x.a,x.b].includes(a)&&[x.a,x.b].includes(b)))edges.push({a,b,type,note})
 }
 const next=replace?new Map():new Map(engine.populations)
 if(d.weights!==undefined){
   if(!d.weights||typeof d.weights!=='object'||Array.isArray(d.weights))throw Error('Réglages invalides')
   const validator=Visages({groups,banks,rep})
   for(const [key,w] of Object.entries(d.weights)){
     validator.setWeights(key,w)
     if(!next.has(key)&&validator.populations.has(key))next.set(key,validator.populations.get(key))
   }
 }
 const entries=book.read(d.journal===undefined?[]:d.journal,ids,replace?[]:journal)
 if(!d.portraitSet)for(const person of roster)if(!existing.has(person.id))keepEarlierLooks(person)
 journal=entries
 companies=teams;ties=edges;previousTie=null;activeTeam='';scope='all';proposals=[]
 engine.populations.clear()
 for(const [k,v] of next)engine.populations.set(k,v)
}
function sigil(index){
 const figure=index?
 '<path fill="#29645f" d="M32 6a26 26 0 1 1 0 52 26 26 0 1 1 0-52"/><ellipse cx="32" cy="32" rx="14" ry="25"/><path d="M6 32h52M11 17q21 13 42 0M11 47q21-13 42 0M32 6v52"/><path fill="#e1ae61" d="M32 45Q18 30 18 23a14 14 0 1 1 28 0q0 7-14 22Z"/><circle cx="32" cy="23" r="7" fill="#14443e"/>':
 '<path d="M10 40V18l22-12 22 12v22L32 57Z"/><g fill="#28665e"><circle cx="15" cy="27" r="8"/><circle cx="49" cy="27" r="8"/><path d="M2 46q1-12 13-12t13 12ZM36 46q1-12 13-12t13 12Z"/></g><circle cx="32" cy="21" r="10" fill="#d9a85d"/><path fill="#204340" d="M14 51q2-18 18-18t18 18l-18 9Z"/><path fill="#efcb86" d="m32 37 5 9-5 9-5-9Z"/>'
 return '<svg class="sigil" aria-hidden="true" viewBox="0 0 64 64" stroke="#f8d491" stroke-width="1.7" fill="none" stroke-linejoin="round">'+figure+'</svg>'
}
