function roster(){return all}
// Navigation et décors de l'édition Orfèvre
let view='home',draw=0,proposals=[],mosaic=true,scope='all'
const glyphs={
 home:'M2 11 12 3l10 8M5 10v11h5v-6h4v6h5V10',
 people:'M4 20v-1a6 6 0 0 1 12 0v1M6 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M17 4q6 4 0 7m1 3q4 1 4 6',
 pen:'M3 21 15 9M6 18l1-8C9 4 14 2 22 2l-2 7-5 2 3 1-4 4-8 2Z',
 save:'M4 3h13l4 4v14H3V3ZM8 3v6h8V3M7 21v-8h10v8',
 star:'m12 2 3.2 6.3 7 1-5.1 5 1.2 7-6.3-3.4-6.3 3.4 1.2-7-5.1-5 7-1Z',
 pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
 refresh:'M4 10A8.3 8.3 0 0 1 19 7l2 3m0-6v6h-6M20 14A8.3 8.3 0 0 1 5 17l-2-3m0 6v-6h6',
 book:'M12 6Q8 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 eye:'M2 12Q12-4 22 12 12 28 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 hour:'M5 2h14M5 22h14M7 2v3c0 4 10 10 10 14v3M17 2v3c0 4-10 10-10 14v3',
 send:'M4 12v9h16v-9M12 16V2m-5 5 5-5 5 5',
 die:'M12 1 22 7v11l-10 5-10-5V7ZM2 7l10 1 10-1M2 18l5-3 5-7 5 7H7l5 8 5-8 5 3M12 1v7'
}
const ico=k=>'<svg class="symbol" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[k]+'"/></svg>'
const artIcon=i=>'<span aria-hidden="true" class="paint paint'+i+'"></span>'
const paintings=['Camp du Dernier Feu','Cour impériale','Sharn','Forlin']
function world(loc){
 let n=locales.indexOf(loc)+1
 return n>=136||[90,91,92,108].includes(n)?0:n>=127?1:n===115||[41,42,43,70,71,72,73,84,106].includes(n)?3:2
}
function go(place){

 if(!ready)return
 closeBox();view=place;render();scrollTo(0,0)
}
function gallery(){if(view==='home')activeTeam='';go('gallery')}
function menu(){
 return [['home','Accueil',"go('home')"],['people','Galerie','gallery()'],['pen','Créer','create()'],['book','Campagne','openBook()'],['save','Sauvegardes','settings()']].map(([ic,l,a],i)=>`<button class="navbtn ${(view==='gallery'&&i===1)||(view==='home'&&!i)||(view==='campaign'&&i===3)?'active':''}" onclick="${a}">${ico(ic)}<span>${l}</span></button>`).join('')
}
function head(){
 $('navigation').innerHTML=menu()
 $('quick').innerHTML=ico('die')+'Improviser'
 document.body.dataset.view=view
}
const likeness={
 Humain:[[1,3],[0,2]],'Humain d’Aen':[[14],[15]],'Humain de Sarlona':[[14,1],[15,2]],Elfe:[[5],[4]],Khoravar:[[5],[4]],'Haut-elfe':[[5],[4]],'Elfe des bois':[[5],[4]],Drow:[[7],[6]],'Shadar-kai':[[7],[6]],Nain:[[8],[9]],Gobelin:[[10],[10]],Orque:[[11],[11]],Forgelier:[[12,13],[12,13]],Kobold:[[16],[16]],Drakéide:[[17],[17]],Aarakocra:[[18],[18]],Tortle:[[19],[19]],Minotaure:[[20],[20]],Gnoll:[[21],[21]],Tabaxi:[[22],[22]],Illithid:[[23],[23]],Hobgobelin:[[24],[]],Changelin:[[],[25]],Tieffelin:[[],[26]],Gnome:[[27],[]],Halfelin:[[28],[29]],Féral:[[],[30]],Goliath:[[31],[]]
}
const validFace=i=>Number.isInteger(i)&&i>=0&&i<32
function faceId(q){
 if(validFace(q.folio)||q.folio===-1)return q.folio
 const a=likeness[q.group]?.[q.sex==='Féminin'?1:0]||[]
 return a.length?engine.picker(q.seed||q.id)(a):-1
}
function distinguish(items){
 const taken=new Set()
 for(const q of items){
   const i=faceId(q)
   if(i<0)continue
   if(taken.has(i))q.folio=likeness[q.group][q.sex==='Féminin'?1:0].find(x=>!taken.has(x))??-1
   taken.add(faceId(q))
 }
}
function face(i,cls=''){
 const index=i%16
 return '<span class="artface '+cls+'" style="background-image:var(--'+(i<16?'faces':'others')+');background-position:'+((index%4)*100/3)+'% '+(Math.floor(index/4)*100/3)+'%"></span>'
}
function thumb(q,cls){
 if(q.photo)return '<img alt="" class="'+cls+'" src="'+esc(q.photo)+'">'
 const i=faceId(q)
 if(validFace(i))return face(i,cls)
 return '<span class="crest w'+world(q.GEO)+' '+cls+'">'+esc((q.name||'?').split(' ').map(x=>x[0]).slice(0,2).join(''))+'</span>'
}
function setFace(i){save();delete p.photo;p.folio=i;closeBox();refresh()}
function albums(){
 return '<div class="cap">Les portraits de l’atelier</div><div class="album">'+Array.from({length:32},(_,i)=>'<button class="'+(faceId(p)===i&&!p.photo?'selected':'')+'" aria-label="Portrait '+(i+1)+'" onclick="setFace('+i+')">'+face(i)+'</button>').join('')+'</div><button class="wide" onclick="setFace(-1)">Afficher les initiales</button>'
}
function locationRow(){
 return '<label class="locale">'+ico('pin')+'<span>Lieu actif</span><select id="where" aria-label="Lieu actif" onchange="changePlace(this.value)">'+opt(locales,context)+'</select></label>'
}
function changePlace(v){context=v;proposals=[];render()}
function headings(name,act=''){return '<div class="section-title"><h2>'+esc(name)+'</h2><i></i>'+act+'</div>'}
function buttonArt(i,label,sub,action){return `<button class="illbtn" onclick="${action}">${artIcon(i)}<span><b>${label}</b><small>${sub}</small></span></button>`}
const archetypes=[['Humain','Féminin'],['Forgelier','Masculin'],['Nain','Masculin'],['Elfe','Féminin'],['Humain d’Aen','Masculin'],['Gobelin','Masculin'],['Drow','Féminin'],['Kobold','Masculin'],['Gnome','Masculin'],['Drakéide','Masculin'],['Halfelin','Féminin'],['Khoravar','Masculin'],['Tabaxi','Féminin'],['Aarakocra','Masculin'],['Nain','Féminin'],['Féral','Féminin'],['Humain','Masculin'],['Tortle','Masculin']]
function refill(){
 let a=archetypes.slice()
 if(world(context)===1)a.unshift(['Humain d’Aen','Féminin'])
 if(world(context)===3)a.unshift(['Elfe des bois','Masculin'])
 proposals=[]
 for(let i=0;i<6;i++){
   let [group,sex]=a[(i+draw*6)%a.length]
   const local=engine.distribution(context)
   if(local.source||!local.weights[group]){
     group=undefined;sex=undefined
   }
   let q=engine.generate({place:context,group,sex,seed:context+'-folio-'+draw+'-'+i},[...proposals,...all])
   proposals.push(q)
 }
 distinguish(proposals)
}
function adopt(i){
 const q=proposals[i];q.id=id();q.touch=Date.now();proposals=[];add(q)
}
function preview(i){
 const q=proposals[i]
 show('Rencontre possible',`<div class="row lead">${thumb(q,'portrait')}<div><h2>${esc(q.name)}</h2><small>${esc(q.MET)} · ${esc(q.group)}</small></div></div><blockquote>« ${esc(q.REP.replace(/^[« ]+|[» ]+$/g,''))} »</blockquote><div class="card"><span class="cap">Motivation</span><p>${esc(q.MOT)}</p></div><button class="green wide space" onclick="adopt(${i})">Ajouter à ma galerie</button><small>Cette proposition reste hors de ta galerie tant que tu ne l’ajoutes pas.</small>`)
}
function tile(q,action){
 return `<button class="tile" onclick="${action}">${thumb(q,'painting')}${q.star?'<span class="favorite">★</span>':''}<span class="tiletext"><b>${esc(q.name)}</b><small>${esc(q.MET||q.group)}</small></span></button>`
}
function front(){
 if(!proposals.length)refill()
 const recent=all.filter(x=>!x.arch).sort((a,b)=>b.touch-a.touch).slice(0,6)
 const picks=recent.length?headings('Derniers personnages','<button class="link" onclick="gallery()">Tout voir '+ico('next')+'</button>')+'<div class="rack">'+recent.map(q=>tile(q,'use(roster()['+all.indexOf(q)+'])')).join('')+'</div>':''
 return `<section class="cover"><div class="intro"><div class="cap rune">Eberron &nbsp; ◆ &nbsp; Carnet du maître</div><h1>Qui entre<br><em>en scène ?</em></h1>${locationRow()}</div><div class="spark"></div></section>
 <div class="choices">${buttonArt(0,'Improviser','Un PNJ en un geste','newNpc()')}${buttonArt(1,'Sur mesure','Créer une fiche','create()')}${buttonArt(2,'Galerie',all.length?all.length+' fiche'+(all.length>1?'s':''):'Mes personnages','gallery()')}${buttonArt(3,'Sauvegardes','Importer et exporter','settings()')}</div>
 ${encounterTools()}${campaignStrip()}${picks}${headings('Rencontres possibles','<button class="link" onclick="draw++;refill();render()">'+ico('refresh')+' Renouveler</button>')}
 <div class="rack">${proposals.map((q,i)=>tile(q,'preview('+i+')')).join('')}</div>
 ${headings('Changer de décor')}
 <div class="places">${paintings.map((name,i)=>`<button class="scene w${i}" onclick="changePlace(paintings[${i}]);scrollTo({top:0,behavior:'smooth'})"><span>${name}</span></button>`).join('')}</div>`
}
function archiveView(){
 $('collection').hidden=false;teamToolbar()
 $('count').textContent=all.length
 list()
}
function list(){
 const mode=$('sort').selectedIndex,words=norm($('search').value).split(/\s+/)
 const visible=all.filter(x=>(!activeTeam||x.team===activeTeam)&&!!x.arch===(mode===4)&&(mode!==3||x.star)&&(scope!=='local'||x.GEO===context)&&words.every(f=>norm(Object.entries(x).filter(([k])=>k!=='photo').map(([,v])=>v).concat(dossier(x).factions.map(e=>e.faction)).join(' ')).includes(f))).sort((a,b)=>mode===1||mode===2?String(a[mode===1?'name':'GEO']).localeCompare(String(b[mode===1?'name':'GEO']),'fr'):b.touch-a.touch)
 $('count').textContent=visible.length
 $('people').className=mosaic?'mosaic':'rows'
 $('layout').innerHTML=ico(mosaic?'list':'grid')
 $('local').classList.toggle('selected',scope==='local')
 $('people').innerHTML=visible.map(q=>mosaic?tile(q,'use(roster()['+all.indexOf(q)+'])'):`<button class="person" onclick="use(roster()[${all.indexOf(q)}])">${thumb(q,'med')}<span class="grow">${q.star?'★ ':''}${esc(q.name)}<small>${esc(q.MET)} · ${esc(q.GEO)}</small></span>${ico('next')}</button>`).join('')||'<div class="empty">'+artIcon(2)+'<h2>'+(all.length?'Aucune fiche correspondante':'Le premier chapitre')+'</h2><p>'+(all.length?'Modifie ta recherche ou tes filtres.':'Crée un personnage ou importe tes fiches existantes.')+'</p><button class="green" onclick="create()">Créer sur mesure</button> <button onclick="settings()">Importer</button></div>'
}
function sheet(){
 if(tab===0)return play()
 const same=all.filter(q=>q!==p&&!q.arch&&q.GEO===p.GEO).slice(0,5)
 return `<div class="toolbar row spread"><button class="link" onclick="gallery()">${ico('back')} Galerie</button>${locationRow()}</div>
 <div class="hero scene w${world(p.GEO)}"><button class="porthole" aria-label="Choisir le portrait" onclick="picture()">${thumb(p,'portrait')}<i>${ico('pen')}</i></button><div class="info"><span class="cap">${esc(p.GEO||'Sans lieu')} · ${esc(p.arch?'Archivé':p.status||'Import')}</span><h1>${esc(p.name)}</h1><p>${esc([p.MET,p.group,p.origin].filter(Boolean).join(' · '))}</p></div><button class="fave ${p.star?'lit':''}" aria-label="Favori" onclick="save();p.star=!p.star;render()">${ico('star')}</button></div>
  ${companyOf(p)?'<button class="wide bannerChip" onclick="tab=3;render()">'+ico('people')+esc(companyOf(p).name)+' · '+esc(p.duty)+' '+ico('next')+'</button>':''}
 ${sheetTabs()}
 <div class="dossier"><div class="content">${[play,prep,memory,network,cockpit][tab]()}<div class="row wrap tools">${badges()}</div><p class="note">Tirage ${esc(p.seed||'importé')} · Les propositions restent à valider en jeu.</p></div>
 <aside><div class="card asideinfo"><span class="cap">Lieu de rencontre</span><div class="scene w${world(p.GEO)}"><span>${esc(p.GEO||'Sans lieu')}</span></div><p class="cap">Intrigue</p><h3>${esc(p.theme||'À définir')}</h3><div class="space">${esc(p.ATT)}</div><button class="wide" onclick="note()">＋ Rencontre</button></div>
 ${same.length?'<h3>Au même endroit</h3>'+same.map(q=>'<button class="person" onclick="use(roster()['+all.indexOf(q)+'])">'+thumb(q,'med')+'<span>'+esc(q.name)+'<small>'+esc(q.MET)+'</small></span></button>').join(''):''}</aside></div>`
}
function render(){
 head()
 $('collection').hidden=true
 $('main').innerHTML=view==='home'?front():view==='sheet'&&p?sheet():view==='campaign'?campaign():''
 if(view==='gallery')archiveView()
 const here=document.querySelector('.castRail [aria-pressed=true]')
 if(here){const rail=here.parentElement;rail.scrollLeft=here.offsetLeft-rail.offsetLeft-(rail.clientWidth-here.clientWidth)/2}
 remember()
}

// L’illustration d’en-tête rappelle l’action choisie.
function emblem(title){
 if(['Créer un groupe','Aperçu du groupe','Relation entre PNJ','Modifier le groupe'].includes(title))return sigil(0)
 if(title==='Population')return sigil(1)
 const map={'Créer sur mesure':1,'Rencontre possible':0,'Sauvegardes privées':3,'Portrait':2,'Exporter vers Cockpit':3,'Noter une rencontre':1,'Si les PJ…':0,'Vue joueurs':2}
 return Object.hasOwn(map,title)?artIcon(map[title]):''
}
