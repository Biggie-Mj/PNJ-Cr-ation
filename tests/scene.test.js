const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(__dirname+'/../'+name,'utf8')
const ctx=vm.createContext({console,assert,structuredClone,location:{protocol:'file:',hostname:''},document:{getElementById:()=>({})}})
for(const code of ["const {groups,labels,banks,rep}="+read('registre.json'),'const silhouetteRows='+read('silhouettes.json')+',silhouetteMedia=null;',...['moteur','collectifs','interface','atelier','palais','liens','chronique','campagne','installation','atlas','scene'].map(f=>read(f+'.js'))])vm.runInContext(code,ctx)
vm.runInContext(String.raw`
context='Dorwine'
for(const group of Object.keys(groups)){
 p=engine.generate({group,seed:group,deep:true})
 p.id='test'
 all=[p]
 tab=0
 const markup=sheet()
 assert.ok(!markup.includes('d="undefined"'))
 assert.equal((markup.match(/aria-current="page"/g)||[]).length,1)
 assert.ok(markup.includes('<details class="fold privateFold">'))
 for(const field of ['MOT','MAN','REP','VOI','SEC','SAV','GEO'])assert.ok(markup.includes("edit('"+field+"')"))
 assert.ok(markup.indexOf('class="spoken"')<markup.indexOf('class="prompts"'))
 for(tab=1;tab<5;tab++)assert.ok(sheet().includes('aria-current="page"'))
}
tab=0
Object.assign(p,{name:'Zel <Archère> X',revealed:'Insigne <public>',SEC:'INTERDIT',SAV:'INTERDIT',MOT:'INTERDIT',VOI:'INTERDIT',REP:'INTERDIT',MAN:'INTERDIT',GEO:'INTERDIT'})
const before=JSON.stringify(p)
for(const media of [{portraitMode:'initials'},{folio:30},{photo:'data:image/jpeg;base64,PERSONNEL'}]){
 const q={...p,...media}
 for(let f=0;f<8;f++){
  const result=playerMarkup(q,f&1,f&2,f&4)
  assert.equal(result.includes('Zel &lt;Archère&gt;'),!!(f&1))
  assert.equal(result.includes('Insigne &lt;public&gt;'),!!(f&2))
  assert.equal(result.includes('anonSeal'),!!(f&4)&&media.portraitMode==='initials')
  assert.equal(result.includes('arcanePortrait'),!!(f&4)&&media.folio===30)
  assert.equal(result.includes('PERSONNEL'),!!(f&4)&&!!media.photo)
  assert.doesNotMatch(result,/INTERDIT|<public>|<Archère>|class="crest/)
 }
}
assert.equal(JSON.stringify(p),before)
all=[p,{...p,id:'a',name:'Voisin'},{...p,id:'b',name:'Absent',arch:true}]
assert.ok(castStrip(p).includes('Voisin'))
assert.ok(!castStrip(p).includes('Absent'))
p.team=all[1].team='t'
companies=[{id:'t',name:'Équipe & témoins'}]
assert.ok(castStrip(p).includes('Équipe &amp; témoins'))
assert.ok(castStrip(p).includes('roster()[1]'))
`,ctx)
console.log('42 peuples, 5 onglets, 24 variantes de projection et navigation entre personnages vérifiés.')
