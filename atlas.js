// Les numéros 0 à 31 restent ceux du premier album, y compris dans les sauvegardes.
const portraitSheets=['faces','others','face20','face21','face22','face23']
const likeness={
 Humain:[[1,3],[0,2]],Elfe:[[5],[4]],Nain:[[8,95],[9,94]],Gnome:[[27],[63]],Halfelin:[[28],[29]],
 Drakéide:[[17],[69]],Orque:[[11,66],[67]],Goliath:[[31],[65]],Aasimar:[[32],[33]],Tieffelin:[[62],[26]],
 Forgelier:[[12,13,72,73,92,93],[12,13,72,73,92,93]],'Humain d’Aen':[[14,78],[15,79]],Gobelin:[[10],[68]],
 Drow:[[7],[6]],'Haut-elfe':[[80],[81]],'Shadar-kai':[[74],[75]],'Elfe des bois':[[76],[77]],Duergar:[[34],[35]],
 'Humain de Sarlona':[[82],[83]],Changelin:[[61],[25]],Féral:[[64],[30]],Kalashtar:[[36],[37]],Khoravar:[[84],[85]],
 Hobgobelin:[[24],[60]],Gobelours:[[38],[39]],Kobold:[[16],[86]],Minotaure:[[20],[87]],Githyanki:[[40],[41]],
 Githzerai:[[42],[43]],Tabaxi:[[22],[71]],Tortle:[[19],[88]],Aarakocra:[[18],[70]],Hadozee:[[44],[45]],
 'Thri-kreen':[[46],[47]],Naga:[[48],[49]],Vampire:[[50],[51]],Gnoll:[[21],[89]],Ogre:[[52],[53]],
 Troll:[[54],[55]],Illithid:[[23,90],[23,90]],Draconien:[[56],[57]],'Géant de Xen’drik':[[58],[59]]
}
const faceTotal=portraitSheets.length*16
const validFace=i=>Number.isInteger(i)&&i>=0&&i<faceTotal
function looks(q,table=likeness){
 if(!Object.hasOwn(table,q.group))return []
 if(table===likeness&&q.group==='Kobold'&&/qorrashi/i.test([q.GEO,q.origin].join(' ')))return [91]
 return table[q.group][Number(q.sex==='Féminin')]
}
function keepEarlierLooks(q){
 if(q.photo||q.folio===-1||validFace(q.folio))return
 const previous=looks(q,formerLooks)
 if(previous.length){
  const was=engine.picker(q.seed||q.id)(previous)
  if(faceId(q)!==was)q.folio=was
 }
}
function faceId(q){
 if(validFace(q.folio)||q.folio===-1)return q.folio
 const a=looks(q)
 return a.length?engine.picker(q.seed||q.id)(a):-1
}
function distinguish(items){
 const taken=new Set()
 for(const q of items){
  if(q.photo)continue
  let i=faceId(q)
  if(i<0)continue
  if(taken.has(i)&&!validFace(q.folio)){
   const choices=q.group==='Kobold'&&looks(q)[0]===91?[91,...likeness.Kobold[Number(q.sex==='Féminin')]]:looks(q)
   i=q.folio=choices.find(x=>!taken.has(x))??-1
  }
  taken.add(i)
 }
}
function face(i,cls=''){
 if(!validFace(i))return ''
 const cell=i%16
 return `<span class="artface ${cls}" style="background-image:var(--${portraitSheets[Math.floor(i/16)]});background-position:${(cell%4)*100/3}% ${Math.floor(cell/4)*100/3}%"></span>`
}
const portraitGroups=Object.entries(likeness).map(([group,ids])=>[group,[...new Set(ids.flat().concat(group==='Kobold'?[91]:[]))]]).sort((a,b)=>a[0].localeCompare(b[0],'fr'))
function choiceMarkup(group){
 const active=faceId(p)
 const ids=portraitGroups.find(([name])=>name===group)?.[1]||[]
 const cards=group?ids:portraitGroups.flatMap(([,a])=>a)
 return cards.map(i=>{
   const title=(i===91?'Kobold qorrashi':portraitGroups.find(([,a])=>a.includes(i))[0])+' · '+(i+1)
   const selected=active===i&&!p.photo&&!inkCurrent(p)
   return `<button type="button" class="${selected?'selected':''}" aria-pressed="${selected}" aria-label="${esc(title)}" title="${esc(title)}" onclick="setFace(${i})">${face(i)}</button>`
 }).join('')
}
function albums(){
 const group=Object.hasOwn(likeness,p.group)?p.group:''
 return `<div class="row lead">${thumb(p,'portrait')}<div><h3>${esc(p.name)}</h3><small>${esc(p.group||'Personnage')} · ${inkCurrent(p)?'Portrait peint · '+p.artId:p.photo?'Photo personnelle':p.folio===-1?'Initiales':validFace(p.folio)?'Portrait choisi':'Portrait automatique'}</small></div></div>
 <label>Album historique · 96 portraits<select id="faceGroup" onchange="$('album').innerHTML=choiceMarkup(this.value)"><option value="">Tous les portraits (${faceTotal})</option>${opt(portraitGroups.map(([g])=>g),group)}</select></label>
 <div id="album" class="album">${choiceMarkup(group)}</div>
 <div class="row wrap"><button class="link" onclick="$('faceGroup').value='';$('album').innerHTML=choiceMarkup('')">Voir les ${faceTotal} portraits</button>
 <button class="link" onclick="setFace(-1)">Afficher les initiales</button></div>`
}

// Un numéro stable par lieu, même si les lignes du registre changent d’ordre.
const atlasByName=new Map(banks.GEO.map(([id,name,region])=>[atlasKey(name),{id,name,region,no:Number(id.slice(4))-1}]))
const atlasEntries=[...atlasByName.values()]
const atlasRegions=[...new Set(atlasEntries.map(x=>x.region))].sort((a,b)=>a.localeCompare(b,'fr'))
function atlasKey(value){return norm(value||'').replace(/[’']/g,"'").replace(/œ/g,'oe').trim()}
const atlasEntry=place=>atlasByName.get(atlasKey(place))
function vista(place){
 const rec=atlasEntry(place)
 if(!rec)return '<i class="vista unknown" aria-hidden="true"></i>'
 // Une marge verticale de 2 % de chaque côté élimine les raccords.
 const pos=((rec.no%8)+.02)/7.04*100
 return `<i class="vista" aria-hidden="true" style="--land:var(--geo${Math.floor(rec.no/8)});--lat:${pos.toFixed(5)}%"></i>`
}
function suggestions(place){
 const here=atlasEntry(place)
 const nearby=atlasEntries.filter(x=>x.region===here?.region).map(x=>x.name)
 const extras=['Camp du Dernier Feu','Cour impériale','Sharn','Forlin','Dorwine','Stormreach']
 return [...new Set([...nearby,...extras])].filter(name=>name!==place).slice(0,4)
}
function selectScenery(no){
 const entry=atlasEntries.find(e=>e.no===no)
 if(!entry)return
 closeBox()
 view='home'
 changePlace(entry.name)
 scrollTo(0,0)
}
function landscapeCard({name,no,region}){
 return `<button class="landCard" onclick="selectScenery(${no})" aria-pressed="${context===name}">${vista(name)}<span><small>${esc(region)}</small><b>${esc(name)}</b></span></button>`
}
function openAtlas(){
 show('Atlas des lieux',`<section class="atlas"><div class="atlasControls">
 <input aria-label="Rechercher un lieu ou une région" type="search" id="landQuery" placeholder="Lieu ou région…" oninput="browseAtlas(0)">
 <select aria-label="Région" id="landRegion" onchange="browseAtlas(0)"><option value="">Toutes les régions</option>${opt(atlasRegions)}</select></div>
 <div class="row spread atlasCount"><small id="landCount" aria-live="polite"></small><button class="link" onclick="resetAtlas()">Tout afficher</button></div>
 <div id="landList" class="landList"></div>
 <div class="row spread atlasPager"><button id="landBefore">← Précédent</button><small id="landPage"></small><button id="landAfter">Suivant →</button></div>
 </section>`)
 browseAtlas(0)
}
function resetAtlas(){
 $('landRegion').value='';$('landQuery').value='';browseAtlas(0)
}
function landMatches(query,region){
 const clean=s=>atlasKey(s).replace(/[’' -]+/g,' ')
 const north=r=>['Aussirath','Aussirath et îles','Toundra des Brumes Blanches'].includes(r.region)
 const words=clean(query).trim().split(/\s+/)
 return atlasEntries.filter(r=>(!region||r.region===region||(region==='Aussirath'&&north(r)))&&words.every(w=>clean(r.name+' '+r.region+(north(r)?' Aussirath':'')).includes(w)))
}
function browseAtlas(page){
 const matches=landMatches($('landQuery').value,$('landRegion').value)
 const size=8,count=matches.length
 $('landList').innerHTML=matches.slice(page*size,(page+1)*size).map(landscapeCard).join('')||'<p>Aucun lieu trouvé. Essaie une autre région.</p>'
 $('landCount').textContent=count+' lieu'+(count>1?'x':'')+' · Toucher pour activer'
 $('landPage').textContent=count?(page+1)+' / '+Math.ceil(count/size):''
 $('landBefore').disabled=page===0
 $('landAfter').disabled=(page+1)*size>=count
 $('landBefore').onclick=()=>browseAtlas(page-1)
 $('landAfter').onclick=()=>browseAtlas(page+1)
 $('modal').scrollTop=0
}
