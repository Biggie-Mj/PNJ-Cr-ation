// En jeu · Les informations de présentation sont choisies séparément à chaque ouverture.
Object.assign(glyphs,{
 focus:'M2 12 12 2l10 10-10 10zM8 12l4-4 4 4-4 4z',
 voice:'M3 10v4M7 6v12M12 3v18M17 7v10M21 10v4',
 hand:'M3 13q0-2 2-1l3 2V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8q0 6-7 6t-10-9',
 lock:'M5 10h14v11H5zM8 10V6a4 4 0 1 1 8 0v4M12 14v3',
 mask:'M12 2 3 6l1 8 8 8 8-8 1-8zM7 10l3 1m4 0 3-1M12 2v20',
})
function sheetTabs(){
 return `<nav class="tabs" aria-label="Fiche de personnage">${['En jeu','Préparer','Mémoire','Liens','Cockpit'].map((l,i)=>`<button aria-current="${tab===i?'page':'false'}" class="${tab===i?'on':''}" onclick="tab=${i};render();scrollTo(0,0)">${ico(['eye','pen','hour','people','send'][i])}${l}</button>`).join('')}</nav>`
}
function castStrip(q){
 const team=companyOf(q)
 let near=team?members(team):all.filter(x=>q.GEO&&x.GEO===q.GEO)
 near=near.filter(x=>x===q||!x.arch)
 if(!team)near=[q,...near.filter(x=>x!==q).sort((a,b)=>b.touch-a.touch).slice(0,7)]
 if(near.length<2&&!team)return ''
 return `<section class="cast">${headings(team?team.name:'Au même endroit',team?'<button class="link" onclick="tab=3;render();scrollTo(0,0)">Voir le groupe</button>':'')}
 <div class="castRail">${near.map(x=>`<button aria-pressed="${x===q}" onclick="use(roster()[${all.indexOf(x)}])">${thumb(x,'med')}<span><b>${esc(x.name)}</b><small>${esc(x.group||x.MET)}</small></span></button>`).join('')}</div></section>`
}
function play(){
 const a=dossier(p)
 const tone=a.attitude||p.stance||engine.byID.get(p.refs.ATT)?.[2]
 const flag=[p.arch?'Archive':null,p.group,tone,a.state].filter(Boolean).join(' · ')
 const cues=[['MOT','focus','Objectif'],['VOI','voice','Voix'],['MAN','hand','Geste']]
 const line=(p.REP||'').trim().replace(/^«\s*|\s*»$/gu,'')
 return `<div class="live">
 <div class="liveTop">
 <button class="link" onclick="gallery()" aria-label="Retour à la galerie">${ico('back')}<span>Galerie</span></button>
 <button class="siteName" title="Modifier le lieu actuel du PNJ" onclick="edit('GEO')">${ico('pin')}<span>${esc(p.GEO||'Lieu à préciser')}</span></button>
 <button class="playerBtn" onclick="publicView()" aria-label="Montrer aux joueurs">${ico('eye')} Vue joueurs</button>
 </div>
 ${sheetTabs()}
 <article class="stage">
  <div class="frontispiece">
   <div class="horizon" aria-hidden="true">${vista(p.GEO)}</div>
   <div class="plateIdentity">
    <button class="artWindow" onclick="picture()" aria-label="Choisir le portrait">${thumb(p,'actor')}<i>${ico('pen')}</i></button>
    <div class="legendName"><span class="cap">${esc(flag||'Personnage')}</span>
    <h1>${esc(p.name)}</h1>
    <p>${esc(p.MET||p.duty||'')}</p></div>
    <button class="fave ${p.star?'lit':''}" aria-label="Favori" aria-pressed="${!!p.star}" onclick="save();p.star=!p.star;refresh()">${ico('star')}</button>
   </div>
   <div class="spoken"><div class="filigree" aria-hidden="true"></div>
   <blockquote><button onclick="edit('REP')" title="Modifier la réplique">${line?'«&nbsp;'+esc(line)+'&nbsp;»':'＋ Écrire une réplique'}</button></blockquote></div>
  </div>
  <div class="prompts">${cues.map(([k,g,title])=>`<button onclick="edit('${k}')"><span class="cap">${ico(g)} ${title}</span><span>${esc(p[k]||'＋ Ajouter')}</span></button>`).join('')}</div>
 </article>
 <div class="folds">${[['SAV','book','Ce que sait le PNJ'],['SEC','lock','Secret du MJ']].map(([k,g,title])=>`<details class="fold ${k==='SEC'?'privateFold':''}"><summary>${ico(g)}${title}</summary><button class="edit" onclick="edit('${k}')">${esc(p[k]||'＋ Ajouter')}</button></details>`).join('')}</div>
 <div class="liveTools"><button class="green" onclick="react()">Si les PJ…</button><button onclick="momentForm()">＋ Événement</button><button onclick="note()">＋ Rencontre</button><button onclick="roll('MAN')" aria-label="Relancer le geste">${ico('refresh')} Geste</button></div>
 ${castStrip(p)}
 ${inPlay()}
 <div class="continuity">
 <details><summary>Comportement et apparence</summary>${[['ATT','Face aux PJ'],['TRA','Caractère'],['PHY','Apparence'],['PEU','Crainte']].map(x=>card(...x)).join('')}</details>
 <details><summary>Situation et évolution</summary>${[['ACT','En ce moment'],['SUI','Sans les PJ'],['next','Prochaine initiative']].map(x=>card(...x)).join('')}</details>
 <details><summary>Identité et origine</summary>${[['name','Nom'],['group','Peuple'],['MET','Métier'],['origin','Milieu'],['revealed','Ce que savent les joueurs']].map(x=>card(...x)).join('')}</details>
 <details><summary>Profil et ressources</summary>${showStats()}</details></div>
 ${badges()}<div class="row wrap sessionPlace">${locationRow()}<small>Lieu des prochains tirages</small></div></div>`
}

// Seuls les champs expressément autorisés arrivent dans le dialogue de projection.
// Le monogramme ordinaire peut révéler des initiales, on le remplace par un sceau.
function playerMarkup(person,withName,withText,withPortrait){
 const illustrated=inkCurrent(person)||person.photo||validFace(faceId(person))
 const name=withName?person.name:''
 const words=withText?person.revealed:''
 const artwork=withPortrait?(illustrated?thumb(person,'audienceFace'):'<span class="anonSeal">'+ico('mask')+'</span>'):''
 return `<div class="audienceArt">${artwork}</div>${name||words?`<div class="audienceCopy">${name?'<h1>'+esc(name)+'</h1>':''}${words?'<p>'+esc(words)+'</p>':''}</div>`:''}`
}
function publicView(){
 const hasText=!!p.revealed?.trim()
 show('Vue joueurs',`<div id="sample" class="audience"></div>
 <div class="checkRows">
 <label><input id="sendFace" type="checkbox" checked>Portrait</label>
 <label><input id="sendName" type="checkbox">Nom</label>
 <label><input id="sendStory" type="checkbox" ${hasText?'':'disabled'}>Informations révélées</label>
 </div>
 <p class="note">${hasText?'Seuls les éléments cochés seront visibles.':'Les informations révélées se renseignent dans Mémoire.'} Vérifie l’aperçu avant de partager l’écran.</p>
 <button class="green wide space" id="startShow">Afficher en plein écran</button>`)
 const sample=()=>{
   const face=$('sendFace').checked,name=$('sendName').checked,words=hasText&&$('sendStory').checked
   $('sample').innerHTML=playerMarkup(p,name,words,face)
   $('startShow').disabled=!(face||name||words)
 }
 for(const k of ['sendFace','sendName','sendStory'])$(k).onchange=sample
 sample()
 $('startShow').onclick=()=>project()
}
function project(){
 const markup=$('sample').innerHTML
 closeBox()
 const stage=$('projection')
 stage.innerHTML=`<div class="audience">${markup}</div><button id="leaveShow">Retour MJ</button>`
 document.body.classList.add('public')
 const exit=()=>{
  stage.close()
  stage.replaceChildren()
  document.body.classList.remove('public')
  document.querySelectorAll('.fold').forEach(el=>el.open=false)
  document.querySelector('.playerBtn')?.focus({preventScroll:true})
 }
 // Évite le retour involontaire à la fiche privée par Échap.
 stage.oncancel=ev=>ev.preventDefault()
 $('leaveShow').onclick=exit
 stage.showModal()
 stage.scrollTop=0
}
