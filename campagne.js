const book=Chronique()
let journal=[],chapter='map',pageOfMap=0,kindOfTie='',sessionFilter='',pendingOnly=false,selectedOrg='',findText='',trail=[]
const dossier=q=>book.profile(journal,q.id)
const byPerson=uid=>all.find(x=>x.id===uid)
const personIdx=q=>all.indexOf(q)
const todayLocal=()=>{let d=new Date();return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
const frenchDay=s=>s.split('-').reverse().join('/')
const uniq=a=>[...new Set(a.filter(Boolean))]
const localeOrder=(a,b)=>a.localeCompare(b,'fr')
function openBook(section='map',q=p){
 if(q!==p)history=[]
 p=q||all[0];chapter=section;pageOfMap=0;trail=[];kindOfTie='';sessionFilter='';pendingOnly=false;selectedOrg='';findText=''
 go('campaign')
}
function jumpTo(i,back=false){
 if(!all[i]||all[i]===p)return
 if(!back&&p)trail.push(p.id)
 p=all[i];history=[];pageOfMap=0;findText='';render()
}
function sheetFrom(i,t=2){
 use(all[i]);tab=t;render()
}
function bookHeader(){
 return `<div class="row spread campaignTitle"><h1>Campagne</h1>${all.length?'<button class="green" id="newMoment" onclick="momentForm()">＋ Événement</button>':''}</div>
 <div class="chapters">${[['map','Carte'],['story','Journal'],['factions','Factions']].map(([key,title])=>`<button class="${chapter===key?'green':''}" onclick="chapter='${key}';render();scrollTo(0,0)">${title}</button>`).join('')}</div>`
}
function campaign(){
 if(!all.length)return bookHeader()+`<div class="empty">${artIcon(2)}<h2>Qui suivras-tu en premier ?</h2><p>Ajoute des personnages pour explorer leurs liens et suivre ce qui change après chaque séance.</p><div class="row wrap"><button onclick="groupForm()" class="green">Créer un groupe</button><button onclick="settings()">Importer ma galerie</button></div></div>`
 p??=all[0]
 return bookHeader()+(chapter==='map'?webMap():chapter==='story'?chronology():factionsView())
}
function personSelect(q,arr=all){
 return arr.slice().sort((a,b)=>localeOrder(a.name,b.name)).map(x=>`<option value="${personIdx(x)}" ${x===q?'selected':''}>${esc(x.name)} · ${esc(x.MET||x.GEO||'PNJ')}${x.arch?' · Archive':''}</option>`).join('')
}
function webMap(){
 const linked=ownEdges().filter(e=>kindOfTie===''||e.type===Number(kindOfTie))
 const peers=uniq(linked.map(e=>byPerson(e.a===p.id?e.b:e.a)))
 const pages=Math.max(1,Math.ceil(peers.length/6))
 pageOfMap=Math.min(pageOfMap,pages-1)
 const side=peers.slice(pageOfMap*6,pageOfMap*6+6),people=[p,...side]
 const xy=people.map((q,i)=>{
   let a=((i-1)/side.length)*Math.PI*2-Math.PI/2
   if(side.length===2)a+=Math.PI/2
   if(side.length===4)a+=Math.PI/4
   return !i?[50,50]:[50+37*Math.cos(a),50+36*Math.sin(a)]
 })
 const group=new Map(people.map((q,i)=>[q.id,i]))
 let cross='',rays=''
 for(const e of ties){
   if(!group.has(e.a)||!group.has(e.b)||(kindOfTie!==''&&e.type!==Number(kindOfTie)))continue
   const i=group.get(e.a),j=group.get(e.b),[x,y]=xy[i],[xx,yy]=xy[j],direct=!i||!j
   const stroke=tone(e.type)
   if(direct)rays+=`<path d="M${x} ${y}L${xx} ${yy}" stroke="${stroke}" stroke-width=".45" opacity=".8"/><circle cx="${(x+xx)/2}" cy="${(y+yy)/2}" r=".8" fill="${stroke}"/>`
   else cross+=`<path d="M${x} ${y}Q${(x+xx)/2+(y-yy)*.21} ${(y+yy)/2+(xx-x)*.21} ${xx} ${yy}" stroke="${stroke}" fill="none" stroke-dasharray="1.3 1" stroke-width=".34" opacity=".75"/>`
 }
 return `<div class="mapfilters"><select aria-label="Centrer sur le personnage" id="focusPerson" onchange="jumpTo(+this.value)">${personSelect(p)}</select>
 <select aria-label="Filtrer les relations" id="kindOfTie" onchange="kindOfTie=this.value;pageOfMap=0;render()"><option value="">Tous les liens</option>${optionsFor(parties.types.map(x=>x[0]),kindOfTie===''?-1:Number(kindOfTie))}</select></div>
 <div class="mapgrid"><div>
 <div class="constellation w${world(p.GEO)}">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#dac181" stroke-width=".18" opacity=".32"><ellipse cx="50" cy="50" rx="37" ry="36"/><ellipse cx="50" cy="50" rx="39" ry="38" stroke-dasharray=".6 1.5"/><circle cx="50" cy="50" r="20"/></g>${cross}${rays}</svg>
 ${people.map((q,i)=>`<button class="orb ${!i?'sun':''}" style="left:${xy[i][0]}%;top:${xy[i][1]}%" aria-label="${i?'Centrer sur':'Ouvrir la fiche de'} ${esc(q.name)}" onclick="${i?'jumpTo('+personIdx(q)+')':'sheetFrom('+personIdx(q)+',3)'}">${thumb(q,'sphere')}<span class="orbtitle">${esc(q.name)}</span></button>`).join('')}
 ${trail.length?`<button class="trace" aria-label="Centre précédent" onclick="jumpTo(personIdx(byPerson(trail.pop())),true)">${ico('back')}</button>`:''}</div>
 ${pages>1?`<div class="row spread space"><button onclick="pageOfMap--;render()" ${pageOfMap?'':'disabled'}>←</button><small>Page ${pageOfMap+1} sur ${pages} · ${peers.length} PNJ</small><button onclick="pageOfMap++;render()" ${pageOfMap+1<pages?'':'disabled'}>→</button></div>`:''}
 <div class="legend"><span>◆ Soutien</span><span>◆ Tension</span><span>◆ Autre lien</span></div>
 <small>Touche un portrait pour le placer au centre. Les pointillés relient les autres PNJ visibles entre eux.</small>
 </div><section class="atlasSide"><div class="card leadCard"><div class="cap">Au centre · ${esc(p.GEO||'Sans lieu')}</div><h2>${esc(p.name)}</h2>${statusLine(p)}
 <div class="row wrap"><button onclick="sheetFrom(${personIdx(p)},3)">Voir la fiche</button><button class="green" onclick="bond()">＋ Relier</button></div></div>
 ${peers.length?linked.filter(e=>side.includes(byPerson(e.a===p.id?e.b:e.a))).map(e=>{
  const out=e.a===p.id,peer=byPerson(out?e.b:e.a)
  return `<div class="maplink" style="--ink:${tone(e.type)}"><button class="row" onclick="jumpTo(${personIdx(peer)});scrollTo(0,0)">${thumb(peer,'med')}<span><small>${esc(parties.types[e.type][out?1:2])}</small>${esc(peer.name)}</span></button><button class="link" aria-label="Modifier le lien avec ${esc(peer.name)}" onclick="bond(${ties.indexOf(e)})">${ico('pen')}</button>${e.note?'<p>'+esc(e.note)+'</p>':''}</div>`
 }).join(''):'<p class="note">'+(kindOfTie?'Aucun lien de ce type.':'Utilise « Relier » pour ajouter une relation.')+'</p>'}
 ${previousTie?'<button onclick="restoreTie()">Annuler la dernière modification des liens</button>':''}
 </section></div>`
}
function tone(t){return [1,5,10].includes(t)?'#ff977b':[0,3,6,7,9].includes(t)?'#83dacc':'#ffd489'}
function statusLine(q){
 const a=dossier(q)
 const tags=[a.state,a.attitude&&'PJ · '+a.attitude,...a.factions.map(e=>e.faction+' · '+e.rank)].filter(Boolean)
 return tags.length?'<div class="tags">'+tags.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>':''
}

function momentForm(idx=-1,faction='',q=p){
 const old=journal[idx],who=old?byPerson(old.who):q
 if(!who)return
 const e=old||{date:todayLocal(),session:journal.find(x=>x.date===todayLocal())?.session||'',faction,rank:faction?'Membre':'',others:[]}
 const choices=(a,x)=>a.map(v=>`<option value="${esc(v)}" ${v===x?'selected':''}>${esc(v||'Sans changement')}</option>`).join('')
 const suggestions=uniq([...journal.map(x=>x.faction),...all.map(x=>x.ORG),...banks.ORG.map(x=>x[1]),'Ligue du Rempart','Concorde des Serments','Compagnie Créole','Fraternité des Cendres']).sort(localeOrder)
 const suggest=(n,a)=>`<datalist id="${n}">${a.map(v=>'<option value="'+esc(v)+'"></option>').join('')}</datalist>`
 show(old?'Modifier l’événement':'Nouvel événement',`<label>PNJ principal<select id="whoEvt">${personSelect(who)}</select></label>
 <div class="datepair"><label>Date de séance<input type="date" id="dayEvt" value="${esc(e.date)}"></label><label>Séance<input id="sessionEvt" list="sessions" placeholder="Nom ou numéro" value="${esc(e.session)}"></label></div>
 ${suggest('sessions',uniq(journal.map(x=>x.session)))}
 <label>Événement ou action des PJ<textarea id="actionEvt" placeholder="Les PJ ont ramené Lise au camp.">${esc(e.action)}</textarea></label>
 <label>Conséquence · MJ<textarea id="effectEvt" placeholder="Que fait ce PNJ en retour ?">${esc(e.result)}</textarea></label>
 <div class="datepair"><label>Attitude envers les PJ<select id="attEvt">${choices(book.attitudes,e.attitude)}</select></label><label>Situation<select id="stateEvt">${choices(book.situation,e.state)}</select></label></div>
 <details ${e.faction?'open':''}><summary>Affiliation et rôle</summary><label>Faction<input id="orgEvt" list="orgs" value="${esc(e.faction)}" placeholder="Choisir ou écrire un nom"></label>${suggest('orgs',suggestions)}
 <label>Rôle<select id="rankEvt">${choices(book.roles,e.rank)}</select></label></details>
 ${all.length>1?`<details ${e.others.length?'open':''}><summary>Autres témoins de la scène</summary><small>La scène apparaîtra dans leur mémoire. Seul le PNJ principal change d’état ou de faction.</small>
 <input type="search" id="filterEvt" placeholder="Rechercher un témoin">
 <div class="witnesses">${all.map((x,i)=>`<label class="row"><input type="checkbox" value="${i}" ${e.others.includes(x.id)?'checked':''}>${esc(x.name)}</label>`).join('')}</div></details>`:''}
 <label>Suite à jouer<input id="todoEvt" value="${esc(e.todo)}" placeholder="Ce qu’il faudra reprendre en séance"></label>
 <label>Échéance facultative<input type="date" id="dueEvt" value="${esc(e.due)}"></label>
 <p class="red" role="alert" id="evtError"></p>
 <div class="row wrap"><button class="green grow" id="saveEvt">Enregistrer</button>${old?'<button class="red" id="deleteEvt">Supprimer</button>':''}</div>`)
 const target=()=>all[Number($('whoEvt').value)]
 function witnesses(){
  document.querySelectorAll('.witnesses input').forEach(x=>{
   const other=all[Number(x.value)]
   if(other===target())x.checked=false
   x.parentElement.hidden=other===target()||!norm(other.name).includes(norm($('filterEvt').value))
  })
 }
 if($('filterEvt')){$('filterEvt').oninput=witnesses;$('whoEvt').onchange=witnesses;witnesses()}
 $('orgEvt').oninput=()=>{if(!$('orgEvt').value.trim())$('rankEvt').value=''
 else if(!$('rankEvt').value)$('rankEvt').value='Membre'}
 function commit(rows,entry){
   try{journal=book.read(rows,new Set(all.map(x=>x.id)))}catch{$('evtError').textContent='Vérifie la date et les champs saisis.';return}
   target().touch=Date.now()
   if(view==='campaign'&&chapter==='story'){sessionFilter='';pendingOnly=false;findText=''}
   if(view==='campaign'&&chapter==='factions'&&entry?.faction)selectedOrg=book.key(entry.faction)
   if(view==='campaign'&&chapter==='map'&&p!==target()){p=target();pageOfMap=0;trail=[]}
   history=[];closeBox();render();toast(entry?'Événement enregistré':'Événement supprimé')
 }
 $('saveEvt').onclick=()=>{
  const text=k=>$(k+'Evt').value.trim()
  const item={id:old?.id||id(),stamp:old?.stamp??Math.max(Date.now(),(journal.find(x=>x.date===text('day'))?.stamp||0)+1),who:target().id,
    date:text('day'),session:text('session'),action:text('action'),result:text('effect'),state:text('state'),attitude:text('att'),faction:text('org').replace(/\s+/g,' '),rank:text('rank'),
    others:[...document.querySelectorAll('.witnesses input:checked')].map(x=>all[Number(x.value)].id),
    todo:text('todo'),due:text('due'),done:!!(old?.done&&old.todo===text('todo'))}
  if(![item.action,item.result,item.todo,item.rank,item.attitude,item.state].some(Boolean))return $('evtError').textContent='Ajoute un fait, un changement ou une suite à jouer.'
  if(!item.todo&&item.due)return $('evtError').textContent='Précise la suite à jouer ou retire son échéance.'
  if(!!item.faction!==!!item.rank)return $('evtError').textContent='Renseigne à la fois la faction et le rôle.'
  commit([item,...journal.filter(x=>x!==old)],item)
 }
 if(old)$('deleteEvt').onclick=()=>{if(confirm('Supprimer cet événement de toutes les fiches concernées et recalculer leur situation ?'))commit(journal.filter(x=>x!==old))}
}
function toggleTask(i){
 const e=journal[i];e.done=!e.done;refresh()
}
function entryCard(e,local=false){
 const q=byPerson(e.who),i=journal.indexOf(e)
 const changes=[e.attitude&&'PJ · '+e.attitude,e.state,e.faction&&e.faction+' · '+e.rank].filter(Boolean)
 return `<article class="card record"><div class="row spread"><span class="cap">${frenchDay(e.date)}${e.session?' · '+esc(e.session):''}</span><button class="link" onclick="momentForm(${i})">Modifier</button></div>
 ${local&&p===q?'':`<button class="link evtOwner" onclick="sheetFrom(${personIdx(q)})">${thumb(q,'med')}${esc(q.name)}</button>`}
 ${e.action?'<p>'+esc(e.action)+'</p>':''}
 ${e.result?'<p class="impact"><b>Conséquence</b> · '+esc(e.result)+'</p>':''}
 ${changes.length?'<div class="tags">'+changes.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>':''}
 ${e.others.length?'<small>Avec '+e.others.map(x=>esc(byPerson(x).name)).join(', ')+'</small>':''}
 ${e.todo?`<button class="wide task ${e.done?'done':''}" onclick="toggleTask(${i})"><span>${e.done?'✓ Terminée':'○ À jouer'}${e.due?' · '+frenchDay(e.due):''}</span> ${esc(e.todo)}</button>`:''}</article>`
}
function chronology(){
 const sessions=uniq(journal.map(e=>e.session))
 return `<div class="row wrap space"><select class="grow" id="sessionFilter" aria-label="Filtrer par séance" onchange="sessionFilter=this.value;render()"><option value="">Toutes les séances</option>${opt(sessions,sessionFilter)}</select><button class="${pendingOnly?'green':''}" id="pending" aria-pressed="${pendingOnly}" onclick="pendingOnly=!pendingOnly;render()">À jouer · ${journal.filter(e=>e.todo&&!e.done).length}</button></div>
 <input type="search" placeholder="PNJ, événement, faction…" value="${esc(findText)}" id="findEvent" oninput="findText=this.value;$('entries').innerHTML=eventList()">
 <div id="entries">${eventList()}</div>`
}
function eventList(){
 const match=e=>(!sessionFilter||sessionFilter===e.session)&&(!pendingOnly||e.todo&&!e.done)&&norm([e.action,e.result,e.todo,e.faction,e.session,e.state,e.attitude,byPerson(e.who).name,...e.others.map(x=>byPerson(x).name)].join(' ')).includes(norm(findText))
 const a=journal.filter(match)
 if(pendingOnly)a.sort((x,y)=>(x.due||'9999').localeCompare(y.due||'9999'))
 const notes=pendingOnly||sessionFilter?'':all.flatMap(q=>(q.log||[]).filter(t=>norm(q.name+' '+t).includes(norm(findText))).map(t=>[q,t]))
 const legacy=notes.length?'<details><summary>Notes de rencontre · '+notes.length+'</summary>'+notes.map(([q,t])=>'<button class="link" onclick="sheetFrom('+personIdx(q)+')">'+esc(q.name)+'</button><p class="log">'+esc(t)+'</p>').join('')+'</details>':''
 return (a.map(e=>entryCard(e)).join('')+legacy)||'<p class="note">'+(journal.length?'Aucun événement pour cette sélection.':'Note une première scène avec « ＋ Événement ». Les notes de rencontre restent disponibles dans Mémoire.')+'</p>'
}
function factionsView(){
 const orgs=new Map()
 for(const q of all)for(const e of dossier(q).factions){
   const key=book.key(e.faction)
   if(!orgs.has(key))orgs.set(key,{name:e.faction,members:[]})
   orgs.get(key).members.push({q,e})
 }
 if(!orgs.has(selectedOrg))selectedOrg=orgs.keys().next().value||''
 const org=orgs.get(selectedOrg)
 return `<p class="note">Affiliations confirmées dans le journal. Un même PNJ peut appartenir à plusieurs factions.</p>
 ${!org?'<button class="green" onclick="momentForm(-1,p.ORG)">Ajouter une affiliation</button>':
 `<div class="row wrap"><select class="grow" aria-label="Choisir une faction" id="factionList" onchange="selectedOrg=this.value;render()">${[...orgs].sort(([a],[b])=>localeOrder(a,b)).map(([k,o])=>`<option value="${esc(k)}" ${selectedOrg===k?'selected':''}>${esc(o.name)} (${o.members.length})</option>`).join('')}</select>
 <button onclick="momentForm(-1,orgLabel())">＋ Affiliation</button></div>
 ${org.members.map(({q,e})=>`<div class="card space"><div class="row wrap"><button class="person grow" onclick="sheetFrom(${personIdx(q)})">${thumb(q,'med')}<span>${esc(q.name)}<small>${esc(e.rank)} · ${frenchDay(e.date)}</small></span></button><button onclick="openBook('map',roster()[${personIdx(q)}])">Carte</button><button onclick="momentForm(-1,orgLabel(),roster()[${personIdx(q)}])">Évolution</button></div></div>`).join('')}`}`
}
function orgLabel(){return journal.find(e=>book.key(e.faction)===selectedOrg)?.faction||''}
function personal(){
 const a=dossier(p)
 return `<div class="card tracker"><div class="row spread"><h3>Suivi de campagne</h3><button class="link" onclick="openBook('map')">Carte ↗</button></div>${statusLine(p)}
 <div class="row wrap"><button class="green" onclick="momentForm()">＋ Événement</button><button onclick="momentForm(-1,p.ORG||'')">Affiliation</button></div></div>
 ${a.log.map(e=>entryCard(e,true)).join('')}`
}
function inPlay(){
 const a=dossier(p),e=a.open[0]
 if(!a.log.length)return ''
 return `<div class="card tracker">${statusLine(p)}${e?'<b>À jouer</b> · '+esc(e.todo):''}<button class="link" onclick="tab=2;render()">Mémoire · ${a.log.length} événement${a.log.length>1?'s':''} ↗</button></div>`
}
function campaignStrip(){
 const n=journal.filter(e=>e.todo&&!e.done).length
 return `<button class="wide campaignStrip" onclick="openBook('${n?'story':'map'}');${n?'pendingOnly=true;render()':''}">${ico('book')}<span>Campagne</span><small>${n?n+' suite'+(n>1?'s':'')+' à jouer':'Carte, journal et factions'}</small>${ico('next')}</button>`
}
