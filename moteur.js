/* Visages · moteur indépendant de l’interface et du stockage */
function Visages({groups, banks:B, rep}) {
  const canon=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
  const byID=new Map(Object.values(B).flat().map(x=>[x[0],x]))
  const lieux=new Map(B.GEO.map(x=>[x[1],x]))
  const themes=[...new Set(B.MOT.map(x=>x[2]))]
  const story='MOT PRO SEC ACT SAV SUI RES BES REC LIE AMB ARC'.split(' ')
  const basic='PHY VOI MAN TRA PEU REP ACT MOT SAV SEC SUI ATT RXP'.split(' ')
  const more='STA MON FAM PRE TEN REG QUA DEF PAS MOR CON TIC EXP PRO RES BES REC LIE AMB ARC LEV LIM OBJ'.split(' ')
  const allowedJobs={'MET-488':Object.keys(groups).filter(x=>x!=='Forgelier'),'MET-251':['Khoravar'],'MET-494':['Kobold'],'MET-495':['Drow','Elfe','Elfe des bois','Haut-elfe'],'MET-499':['Kalashtar']}
  const origins={Barakib:['Nain','Nain','Nain','Gnome'],Forlin:['Elfe','Haut-elfe','Elfe des bois'],Dorwine:['Humain','Khoravar','Nain','Halfelin','Elfe','Gnome'],Aen:['Humain d’Aen'],Zilargo:['Gnome','Gnome','Humain'],Darguun:['Gobelin','Hobgobelin','Gobelours'],Aerenal:['Elfe','Haut-elfe'],'Plaines des Talentes':['Halfelin']}
  Object.assign(origins,{
    'Confins de Mror':['Nain','Nain','Nain','Orque','Duergar'],'Valenar':['Elfe','Elfe des bois','Humain'],
    'Q’barra':['Drakéide','Humain','Kobold'],'Sarlona':['Humain de Sarlona','Kalashtar'],
    'Xen’drik':['Drow','Drow','Elfe','Humain'],'Adar':['Kalashtar','Humain de Sarlona'],
    'Marches de l’Ombre':['Orque','Orque','Humain'],'Droaam':['Gnoll','Gobelin','Troll','Minotaure','Gobelours','Ogre'],
    'Territoires qorrashi':['Kobold'],'Sharn':['Humain','Changelin','Forgelier','Khoravar','Gobelin','Gnome'],
    'Khyber':['Duergar','Illithid','Kobold'],'Eldeen':['Féral','Humain','Elfe des bois'],'Argonnessen':['Drakéide','Kobold']
  })
  const common=['Humain','Humain','Nain','Khoravar','Forgelier','Halfelin','Elfe','Gnome','Gobelin','Féral']
  const locationJobs={
   'Fours de Nacre':[41,43,44,46,47,48,50,212],'Camp du Dernier Feu':[371,373,378,261,265,215,466,440,217],'Port des Balises':[241,242,243,244,245,246,252],'Bastion des Serments':[265,271,276,280,294,212],'Barakib':[496,317,111,113,315,161],'Cour impériale':[497,311,321,323,328],'Sharn':[211,215,221,301,441],'Toundra des Brumes Blanches':[466,469,470,494,281],'Bastion volant d’Eredhen':[252,253,254,255,256,257,258,259,260,251],'Forlin':[498,473,478,479,114],'Dorwine':[261,321,331,323,311,121,323,171,180,216],'Nexus':[461,462,463,467,468,361,347],'Territoires qorrashi':[494,466,469,470]}
  const affinities='Ravitaillement Travail Chasse Voyage Ravitaillement Ravitaillement Hospitalité Hospitalité Travail Mine Forge Forge Art Travail Art Mine Magie Dettes Contrebande Dettes Ravitaillement Voyage Voyage Naufrage Port Voyage Tribunal Guerre Guerre Frontière Disparition Héritage Politique Presse École Magie Forge Médecine Médecine Culte Nécropole Art Art Arène Contrebande Espionnage Disparition Chasse Refuge Famille'.split(' ')
  const hints={127:'Diplomatie',152:'Ravitaillement',153:'Port',154:'Guerre',155:'Magie',114:'Mine',151:'Refuge',150:'Espionnage'}
  // Répartition relative par lieu, puis territoire, puis réglages initiaux.
  const populations=new Map()
  function zone(place,regional=false){
    const row=lieux.get(place)
    if(!row)throw Error('Lieu inconnu')
    return regional?'zone:'+row[2]:row[0]
  }
  function defaults(place,regional=false){
    const loc=lieux.get(place)
    const a=(!regional&&origins[place])||origins[loc[2]]||common
    return a.reduce((o,g)=>(o[g]=(o[g]||0)+1,o),{})
  }
  function distribution(place,regional=false){
    const here=zone(place),area=zone(place,true)
    const source=!regional&&populations.has(here)?here:populations.has(area)?area:''
    return {source,weights:{...(populations.get(source)||defaults(place,regional))}}
  }
  function validatedWeights(obj){
    if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error('Répartition invalide.')
    const result={}
    for(const [g,w] of Object.entries(obj)){
      if(!Object.hasOwn(groups,g)||!Number.isInteger(w)||w<0||w>1000)throw Error('Choisis des poids entiers entre 0 et 1 000.')
      if(w>0)result[g]=w
    }
    if(!Object.keys(result).length)throw Error('Donne un poids positif à au moins un peuple.')
    return result
  }
  function setWeights(where,w){
    if(!B.GEO.some(x=>x[0]===where||'zone:'+x[2]===where))throw Error('Territoire inconnu.')
    if(w===null)populations.delete(where)
    else populations.set(where,validatedWeights(w))
  }
  function choose(weights,rng,allowed){
    const items=Object.entries(weights).filter(([g,w])=>w>0&&(!allowed||allowed.includes(g)))
    const total=items.reduce((s,[,w])=>s+w,0)
    if(!total)throw Error('Aucun peuple autorisé pour ce métier dans la population choisie. Précise le peuple ou change le métier.')
    let n=rng.number()*total
    for(const [g,w] of items)if((n-=w)<0)return g
    return items.at(-1)[0]
  }
  function professionStatus(q){
    const n=Number(q.refs.MET?.slice(4))
    if(n===488)return [1,3,4,5,25,26,34]
    if(n>=481&&n<=490)return [1,2,3,6,17,18,26,30,34]
    if(n>=261&&n<=290)return [3,10,11,14,27,30]
    if(n>=231&&n<=240||n>=251&&n<=259)return [7,8,14,18,27]
    if(n>=321&&n<=330)return [11,21,23,28,29,33,39,40]
    if(n>=391&&n<=400)return [5,11,21,22,37,39]
    if(n>=441&&n<=460)return [2,3,6,18,24,32,34,39]
    if(n>=411&&n<=440)return [5,7,14,18,19,21,37,39]
    if(n>=1&&n<=60)return [5,6,7,12,13,14,16,18,20,35]
    if(n>=81&&n<=200)return [5,6,7,12,13,14,15,18,19,21,36,38]
    return [2,3,5,6,7,14,18,21,26,35,37]
  }
  const poor=[1,4,5,6,17,18,25,26,34],rich=[19,20,21,22,23,29,38]
  function picker(seed) {
    let v=2166136261
    for(let c of String(seed))v=Math.imul(v^c.charCodeAt(0),16777619)>>>0
    const r=arr=>arr[Math.floor(r.number()*arr.length)]
    r.number=()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296}
    return r
  }
  function naming(group,sex,milieu,used=[],rng=picker(Math.random())){
    let rows=groups[group]
    if(!Array.isArray(rows))throw Error('Peuple inconnu')
    const eligible=rows.filter(x=>!milieu||x[0]===milieu)
    if(!eligible.length)throw Error('Milieu incompatible avec ce peuple')
    const taken=new Set(used.map(x=>canon(x.name)))
    const recent=new Set(used.slice(0,30).map(x=>canon(x.name.split(' ')[x.group==='Humain d’Aen'?1:0])))
    const step=group==='Aarakocra'?20:40
    const ix=sex==='Féminin'?2:1, start=eligible.indexOf(rng(eligible))
    let fallback
    for(let i=0;i<eligible.length;i++){
      const a=eligible[(start+i)%eligible.length],base=Math.floor(rows.indexOf(a)/step)*step
      const first=rows.indexOf(rng(rows.slice(base,base+step)))-base
      for(let j=0;j<step;j++){
        const family=rows[base+(j+first)%step][3]
        const name=(group==='Humain d’Aen'?[family,a[ix]]:[a[ix],family]).join(' ')
        if(taken.has(canon(name)))continue
        const result={name,group,origin:a[0],sex}
        if(!recent.has(canon(a[ix])))return result
        fallback??=result;break
      }
    }
    if(fallback)return fallback
    throw Error('Toutes les combinaisons sont prises dans ce milieu.')
  }
  function pool(k,q){
    const g=q.group,l=lieux.get(q.GEO),nord=/Aussirath|Toundra/.test(l?.[2]), a=B[k]||[]
    if(k==='STA')return professionStatus(q).map(n=>a[n-1])
    if(k==='MON'){
      const id=Number(q.refs.STA?.slice(4))
      if(id===1)return [a[0]]
      return a.filter(x=>(poor.includes(id)?['Précaire','Modeste']:rich.includes(id)?['À l’aise','Riche']:['Modeste','À l’aise','Précaire']).includes(x[2]))
    }
    if(k==='ATT'&&q.stance)return a.filter(x=>x[2]===q.stance)
    if(k==='MET'&&q.age==='Enfant')return a.filter(x=>x[0]==='MET-488')
    if(k==='FAM'&&q.age==='Enfant')return a.filter(x=>!/son enfant|sa fille|son fils|petits-enfants|épou|conjoint|veuf|veuve/i.test(x[1]))
    if(k==='EB01'&&q.age==='Enfant')return []
    if(story.includes(k)&&themes.includes(q.theme))return a.filter(x=>x[2]===q.theme)
    if(k==='MET')return a.filter(x=>!allowedJobs[x[0]]||allowedJobs[x[0]].includes(g))
    if(k==='PHY')return a.filter(x=>x[2]===g)
    if(k==='PR'&&q.refs.MET)return a.filter(x=>x[0]===byID.get(q.refs.MET)?.[2].split(' · ').at(-1))
    if(k==='RUM')return a.filter(x=>x[2].split('•')[0].trim()===q.GEO)
    if(k==='MAR'){
      if(q.refs.MET==='MET-251')return [byID.get('MAR-006')]
      const lineage=/^Humain/.test(g)?'Humain':/^(Elfe|Haut-elfe)/.test(g)?'Elfe':g
      return a.filter(x=>x[0]==='MAR-014'||x[2].split(' • ')[1]?.split('/').includes(lineage))
    }
    if(k==='VOI')return a.filter(x=>x[2].includes('mentale')===['Illithid','Thri-kreen'].includes(g))
    if(k==='TEN')return a.filter(x=>g==='Naga'?x[2]==='Naga':g==='Aarakocra'?x[2]==='Ailes':nord?x[2].startsWith('Froid'):!['Naga','Ailes'].includes(x[2])&&!x[2].startsWith('Froid'))
    if(k==='CIC'){
      const h={Forgelier:'Forgelier',Naga:'Écailles',Drakéide:'Écailles',Kobold:'Écailles',Tortle:'Carapace',Aarakocra:'Ailes à plumes'}[g]
      return a.filter(x=>h?x[2]===h:x[2].startsWith('Peau'))
    }
    if(k==='DEM')return a.filter(x=>g==='Naga'?x[2]==='Reptation':x[2]==='Tous'||g==='Aarakocra'&&x[2]==='Vol')
    if((k==='PIL'||k==='COI')&&['Forgelier','Tortle','Naga','Illithid','Aarakocra','Thri-kreen','Kobold','Drakéide'].includes(g))return []
    if(k==='MAN'){
      if(g==='Forgelier')return a.filter(x=>x[2]==='Forgelier ou prothèse')
      return a.filter(x=>(x[2].startsWith('Selon')||nord&&x[2]==='Froid')&&!(/lèvre|moustache|barbe|cheveu|bott|orteil|dent|genou|tresse|jambe|cheville|pied|talon|marche |pas |main|doigt|paume|gant|poing|phalange|bras|poignet|coude/i.test(x[1])&&/Naga|Tortle|Aarakocra|Illithid|Thri-kreen/.test(g)))
    }
    if(k==='PRE'||k==='REP')return a.filter(x=>x[2].startsWith('GEO-')?x[2].startsWith(l?.[0]+' '):nord||x[2]!=='Toundra')
    if(k==='PEU'&&g==='Forgelier')return a.filter(x=>!/blêmit|cauchemar|maladie|épidémie|faim|sommeil/i.test(x[1]))
    if(k==='FAM'&&g==='Forgelier')return a.filter(x=>!/enfant adulte|mère|père|enfance|naissance/i.test(x[1]))
    if(k==='TRA'&&g==='Forgelier')return a.filter(x=>!/dorm|mang|faim|respir|boi[tvr]|vaisselle|repas|sommeil/i.test(x[1]))
    return a
  }
  function assign(q,k,x){
    if(!x)return
    q[k]=x[1];q.refs[k]=x[0]
    if(k==='MET'){
      if(!q.lock.PR)assign(q,'PR',byID.get(x[2].split(' · ').at(-1)))
      if(!q.lock.MAR&&x[0]==='MET-251')assign(q,'MAR',byID.get('MAR-006'))
    }
  }
  function select(k,q,used,rng){
    let a=pool(k,q)
    const recent=new Set(used.slice(0,Math.min(16,Math.floor(a.length*.75))).map(x=>x.refs?.[k]))
    const better=a.filter(x=>!recent.has(x[0])&&x[1]!==q[k])
    if(better.length)a=better
    if(k==='REP'||k==='PRE'){
      const local=a.filter(x=>x[2].startsWith('GEO-'))
      if(local.length)return rng(local)
    }
    return rng(a)
  }
  function complete(q,used=[],rng=picker(Math.random()),mode='more'){
    for(const k of mode==='basic'?basic:more){
      if(q.lock[k]||q[k])continue
      assign(q,k,select(k,q,used,rng))
    }
    if(!q.RUM&&!q.lock.RUM)assign(q,'RUM',select('RUM',q,used,rng))
    return q
  }
  function check(q){
    const issues=[]
    if(groups[q.group] instanceof Array&&!groups[q.group].some(x=>x[0]===q.origin))issues.push('Le milieu ne correspond pas au peuple.')
    for(let k of Object.keys(q.refs)){
      const row=byID.get(q.refs[k])
      if(!row||!B[k]?.includes(row))continue
      if(!pool(k,q).includes(row))issues.push((k==='MET'?'Métier à vérifier pour ce peuple':k==='PR'?'Profil différent de celui du métier':k==='MAR'?'Marque à vérifier':'Choix à revoir')+' · '+q.refs[k])
    }
    if(q.age==='Enfant'&&q.refs.MET&&q.refs.MET!=='MET-488')issues.push('Le métier choisi demande une adaptation à l’âge.')
    if(q.group==='Forgelier'&&q.age==='Enfant')issues.push('Préférer une date d’éveil pour un forgelier.')
    if(q.refs.MET==='MET-495')issues.push('Le registre ne distingue pas encore les Kheltari. Vérifie le peuple et la morphologie.')
    if(q.refs.MET==='MET-251'&&q.refs.MAR!=='MAR-006')issues.push('Le pilote a besoin de la marque de la Tempête.')
    return issues
  }
  function generate(opt={},used=[]){
    const seed=String(opt.seed||Math.random().toString(36).slice(2,10)),rng=picker(seed)
    const loc=lieux.get(opt.place)||byID.get('GEO-151')
    const job=byID.get(opt.job)
    if(opt.job&&!B.MET.includes(job))throw Error('Métier inconnu')
    const dist=distribution(loc[1])
    let group=opt.group||(allowedJobs[opt.job]&&!dist.source?rng(allowedJobs[opt.job]):choose(dist.weights,rng,allowedJobs[opt.job]))
    const places=[loc[1],loc[2],{'Confins de Mror':'Mror','Plaines des Talentes':'Talentes','Cyre avant le Deuil':'Cyre','Principautés de Lhazaar':'Lhazaar'}[loc[2]]].filter(Boolean)
    const native=rep.filter(x=>x[0]===group&&places.some(name=>x[3].startsWith(name)))
    const culture=opt.origin||((native.length>0&&rng([1,1,1,0]))?rng(native)[3]:undefined)
    const q={seed,refs:{},lock:{},log:[],status:'Ébauche',...naming(group,opt.sex||rng(['Masculin','Féminin']),culture,used,rng)}
    assign(q,'GEO',loc)
    let jobs=pool('MET',q).filter(x=>!['MET-488','MET-495'].includes(x[0]))
    const ids=locationJobs[loc[1]]||locationJobs[loc[2]]
    if(ids)jobs=jobs.filter(x=>ids.includes(Number(x[0].slice(4))))
    else if(loc[2]==='Aen')jobs=jobs.filter(x=>/Politique|Administration|Armée|Cultures|Culte|Arts précieux/.test(x[2]))
    else if(/Aussirath/.test(loc[2]))jobs=jobs.filter(x=>/Exploration|Nature|Armée|Protection|Soins|Routes/.test(x[2]))
    if(job&&!pool('MET',q).includes(job))throw Error('Métier incompatible avec ce peuple. Choisis « Automatique » pour le peuple ou le métier.')
    const preferred=jobs.filter(x=>!used.slice(0,3).some(y=>y.refs?.MET===x[0]))
    const met=job||rng(preferred.length?preferred:jobs)||B.MET[260]
    assign(q,'MET',met)
    if(met[0]==='MET-488')q.age='Enfant'
    else if(opt.age)q.age=opt.age
    if(['Amicale','Indifférente','Hostile'].includes(opt.stance))q.stance=opt.stance
    if(!q.MAR)assign(q,'MAR',byID.get('MAR-014'))
    const key=Number(met[0].slice(4)),region=hints[Number(loc[0].slice(4))]
    q.theme=themes.includes(opt.theme)?opt.theme:region&&rng([true,false])?region:affinities[Math.floor((key-1)/10)]
    complete(q,used,rng,'basic')
    if(opt.deep)complete(q,used,rng)
    return q
  }
  return {zone,distribution,defaults,setWeights,populations,generate,check,assign,naming,picker,complete,pool,story,select,canon,byID}
}
if(typeof module!=='undefined')module.exports=Visages
