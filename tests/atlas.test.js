const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(__dirname+'/../'+name,'utf8')
const ctx=vm.createContext({console,assert,structuredClone,location:{protocol:'file:',hostname:''},document:{getElementById:()=>({})}})
for(const code of ["const {groups,labels,banks,rep}="+read('registre.json'),"const inkRows="+read('bibliotheque.json')+",inkMedia=null",read('portraits.js'),...['moteur','collectifs','interface','atelier','palais','liens','chronique','campagne','installation','atlas','scene'].map(f=>read(f+'.js'))])vm.runInContext(code,ctx)
vm.runInContext(String.raw`
assert.equal(atlasEntries.length,160)
assert.equal(atlasRegions.length,33)
assert.equal(new Set(locales.map(vista)).size,160)
assert.equal(new Set(atlasEntries.map(x=>x.no)).size,160)
for(const [id,place] of banks.GEO){
 const rec=atlasEntry(place)
 assert.ok(rec.no>=0&&rec.no<160)
 assert.equal(rec.id,id)
 assert.equal(suggestions(place).length,4)
 assert.ok(!suggestions(place).includes(place))
 assert.ok(vista(place).includes('--geo'+Math.floor(rec.no/8)+')'))
 assert.ok(!vista(place).includes('unknown'))
 context=place;proposals=[]
 assert.ok(front().includes(vista(place)))
 p=proposals[0];all=[p];tab=0
 assert.ok(sheet().includes(vista(place)))
}
assert.equal(landMatches('Aussirath','').length,25)
assert.equal(landMatches('','Toundra des Brumes Blanches').length,5)
assert.equal(landMatches('','Eredhen').length,14)
assert.equal(landMatches('','Aen').length,9)
assert.equal(landMatches('oeil confluence','Aussirath')[0].name,'Œil de la Confluence')
assert.equal(landMatches("zul'khar",'')[0].name,'Zul’Khar')
assert.match(vista('Hors registre'),/unknown/)
assert.equal(portraitGroups.length,42)
assert.equal(faceTotal,96)
assert.equal(new Set(portraitGroups.flatMap(([,a])=>a)).size,96)
assert.equal(new Set(Array.from({length:96},(_,i)=>face(i))).size,96)
assert.equal(choiceMarkup('').split('onclick="setFace(').length,97)
assert.equal(faceId({group:'Kobold',GEO:'Territoires qorrashi'}),91)
for(const group of Object.keys(groups))for(const sex of ['Masculin','Féminin']){
 const q={group,sex,seed:group+sex}
 assert.ok(validFace(faceId(q)))
 assert.ok(choiceMarkup(group).includes('setFace('+faceId(q)+')'))
 const old=looks(q,formerLooks)
 keepEarlierLooks(q)
 if(old.length)assert.equal(faceId(q),engine.picker(q.seed)(old))
}
for(let folio=-1;folio<96;folio++){
 const q={group:'Nain',sex:'Masculin',id:'1',folio}
 keepEarlierLooks(q)
 assert.equal(faceId(q),folio)
 assert.match(thumb({...q,photo:'personnelle'},'med'),/personnelle/)
}
assert.equal(validFace(96),false)
const bots=Array.from({length:6},()=>({group:'Forgelier',seed:'même tirage'}))
distinguish(bots)
assert.equal(new Set(bots.map(faceId)).size,6)
assert.ok(bots.every(b=>validFace(faceId(b))))
const old={id:'legacy',group:'Khoravar',sex:'Féminin',seed:'avant'}
hydrate({},[old],true)
assert.equal(faceId(old),4)
const modern={...old,id:'new',folio:undefined}
hydrate({portraitSet:2},[modern],true)
assert.equal(faceId(modern),85)
`,ctx)
const page=read('dist/index.html')
const resources=[...page.matchAll(/url\("\.\/art\/([\w]+\.webp)"\)/g)].map(m=>m[1])
assert.equal(new Set(resources).size,27)
for(const name of resources){
 const bytes=fs.readFileSync(__dirname+'/../dist/art/'+name)
 assert.equal(bytes.toString('ascii',8,12),'WEBP')
 assert.deepEqual(bytes,fs.readFileSync(__dirname+'/../art/'+name))
}
console.log('160 décors, 33 catégories, 96 portraits, 84 choix automatiques, migration des portraits et 27 fichiers d’illustrations vérifiés.')
