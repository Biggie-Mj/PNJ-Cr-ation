// Les 81 silhouettes sont identifiées par le manifeste, indépendamment des anciens folios.
const portraitKey=value=>norm(value||'').replace(/[’']/g,"'").trim()
const portraitLookup=new Map()
for(const row of silhouetteRows){
 for(const group of [row.peuple,...(row.alias||[])])portraitLookup.set(portraitKey(group)+'|'+portraitKey(row.genre),row)
}
const neutralPortrait=silhouetteRows.find(row=>row.genre==='Neutre')
function portraitFor(q){
 return portraitLookup.get(portraitKey(q.group)+'|'+portraitKey(q.sex))||neutralPortrait
}
function portraitMode(q){
 if(q.portraitMode==='initials')return 'initials'
 if(q.portraitMode==='arcane')return 'arcane'
 return q.photo?'photo':'arcane'
}
function portraitSource(row){
 return silhouetteMedia?.[row.id]||'./'+row.image
}
function setPortraitMode(mode){
 if(!['arcane','initials','photo'].includes(mode)||(mode==='photo'&&!p.photo))return
 save();p.portraitMode=mode;closeBox();refresh()
}
function albums(){
 const mode=portraitMode(p),row=portraitFor(p)
 const status={photo:'Photo personnelle',arcane:'Silhouette automatique',initials:'Initiales'}[mode]
 const auto=mode==='arcane'?'':`<button class="green wide" onclick="setPortraitMode('arcane')">Utiliser la silhouette automatique</button>`
 const custom=p.photo&&mode!=='photo'?`<button class="wide" onclick="setPortraitMode('photo')">Retrouver ma photo personnelle</button>`:''
 const initials=mode!=='initials'?`<button class="wide" onclick="setPortraitMode('initials')">Afficher les initiales</button>`:''
 return `<div class="row lead portraitLead">${thumb(p,'portrait')}<div><h3>${esc(p.name)}</h3><small>${esc(p.group||'Personnage')} · ${status}</small></div></div>
 <div class="portraitOptions">${auto}${custom}${initials}</div>
 <p class="note">La silhouette correspond au peuple et au genre de la fiche. Une photo personnelle reste disponible lorsque tu changes de mode.</p>`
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
