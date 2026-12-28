// Bibliothèque de travail. Ne modifie jamais la photo ou le folio sous-jacents.
const inkById=new Map(inkRows.map(r=>[r.id,r]))
const inkCurrent=q=>q&&inkById.get(q.artId)
const inkUrl=(id,small=false)=>inkMedia?'data:image/webp;base64,'+inkMedia[id][small?0:1]:'./'+(small?'thumbnails':'portraits')+'/'+id+'.webp'
const inkKey=s=>norm(s).replace(/[’']/g,' ').trim()
let inkPerson=null,inkState={}
function inkOpen(person=null){
 inkPerson=person
 const group=person?.group||''
 inkState={group:inkRows.some(r=>r.group===group)?group:'',sex:'',age:'',q:'',page:0}
 inkPanel()
}
function inkPanel(){
 const filter=(key,label)=>'<select aria-label="'+label+'" onchange="inkState.'+key+'=this.value;inkDraw(0)"><option value="">'+label+'</option>'+opt([...new Set(inkRows.map(r=>r[key]))].sort((a,b)=>a.localeCompare(b,'fr')),inkState[key])+'</select>'
 show('Les portraits peints',`<div class="row spread"><small>${inkPerson?'Pour '+esc(inkPerson.name):'Consultation libre'} · ${inkRows.length} illustrations</small><button class="link" onclick="inkState={q:'',page:0};inkPanel()">Tout afficher</button></div>
 <input type="search" value="${esc(inkState.q)}" placeholder="Métier, origine, G033-P01…" aria-label="Rechercher un portrait" oninput="inkState.q=this.value;inkDraw(0)">
 <div class="inkFilters">${filter('group','Tous les peuples')}${filter('sex','Apparence')}${filter('age','Tous les âges')}</div>
 <div id="inkResults"></div>${inkPerson?'<button class="wide" onclick="picture()">Retour au portrait et à l’ancien album</button>':''}`)
 inkDraw(inkState.page)
}
function inkDraw(n){
 const s=inkState,words=inkKey(s.q).split(/\s+/)
 const rows=inkRows.filter(r=>['group','sex','age'].every(k=>!s[k]||r[k]===s[k])&&words.every(w=>inkKey([r.id,r.group,r.role,r.origin,r.age,r.met,r.theme,r.brief].join(' ')).includes(w)))
 const pages=Math.max(1,Math.ceil(rows.length/12))
 s.page=Math.min(pages-1,Math.max(0,n))
 const cards=rows.slice(12*s.page,12*s.page+12).map(r=>`<button onclick="inkPreview('${r.id}')" aria-pressed="${inkPerson?.artId===r.id}"><img width="192" height="192" src="${inkUrl(r.id,true)}" alt="${esc(r.group)}"><b>${esc(r.role)}</b><small>${r.id}</small></button>`).join('')
 $('inkResults').innerHTML=`<div class="row spread"><button aria-label="Page précédente" ${s.page?'':'disabled'} onclick="inkDraw(${s.page-1})">←</button><small aria-live="polite">${rows.length} résultat${rows.length>1?'s':''} · ${s.page+1} / ${pages}</small><button aria-label="Page suivante" ${s.page+1<pages?'':'disabled'} onclick="inkDraw(${s.page+1})">→</button></div><div class="inkCards">${cards}</div>${cards?'':'<p>Aucun portrait. Essaie un autre métier ou retire un filtre.</p>'}`
}
function inkPreview(id){
 const r=inkById.get(id)
 if(!r)return
 show(r.role,`<div class="inkPreview"><img src="${inkUrl(id)}" alt="${esc(r.role)}"><div><div class="cap">${id} · ${r.met}</div><h3>${esc(r.group)}</h3><p>${esc(r.sex)} · ${esc(r.age)}</p><p>${esc(r.origin)}</p><small>${esc(r.review)}</small>
 ${inkPerson?'<p>La fiche et le portrait précédent sont conservés.</p><button class="gold wide" onclick="inkChoose(\''+id+'\')">Choisir ce portrait</button>':''}
 <button class="wide" onclick="inkPanel()">Retour aux portraits</button></div></div>`)
}
function inkChoose(id){
 if(!p||p!==inkPerson||!inkById.has(id))return
 save();p.artId=id;closeBox();refresh()
}
function inkRestore(){if(!p?.artId)return;save();delete p.artId;closeBox();refresh()}
