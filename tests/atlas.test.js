const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(__dirname+'/../'+name,'utf8')
const ctx=vm.createContext({console,assert,structuredClone,location:{protocol:'file:',hostname:''},document:{getElementById:()=>({})}})
for(const code of ["const {groups,labels,banks,rep}="+read('registre.json'),'const silhouetteRows='+read('silhouettes.json')+',silhouetteMedia=null;',...['moteur','collectifs','interface','atelier','palais','liens','chronique','campagne','installation','atlas','scene'].map(f=>read(f+'.js'))])vm.runInContext(code,ctx)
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
assert.equal(silhouetteRows.length,81)
assert.equal(new Set(silhouetteRows.map(r=>r.id)).size,81)
assert.equal(new Set(silhouetteRows.map(r=>r.image)).size,81)
const used=new Set()
for(const group of Object.keys(groups))for(const sex of ['Masculin','Féminin']){
 const q={group,sex,seed:group+sex}
 const r=portraitFor(q);assert.notEqual(r.id,'S081')
 used.add(r.id)
 assert.ok(thumb(q,'portrait').includes(r.image))
 assert.ok(thumb(q,'med').includes(r.image))
 assert.ok(thumb(q,'painting').includes(r.image))
}
assert.equal(used.size,80)
for(const sex of ['Masculin','Féminin']){
 assert.equal(portraitFor({group:'Humain',sex}).id,portraitFor({group:'Humain d’Aen',sex}).id)
 assert.equal(portraitFor({group:'Humain',sex}).id,portraitFor({group:'Humain de Sarlona',sex}).id)
}
assert.equal(portraitFor({group:'Hors registre',sex:'Masculin'}).id,'S081')
assert.equal(portraitFor({group:'Humain'}).id,'S081')
for(let folio=-1;folio<96;folio++){
 const q={group:'Nain',sex:'Masculin',id:'1',folio}
 assert.equal(portraitFor(q).id,'S005')
 assert.equal(q.folio,folio)
 assert.match(thumb({...q,photo:'personnelle'},'med'),/personnelle/)
}
assert.equal(portraitFor({group:'Kobold',sex:'Masculin',GEO:'Territoires qorrashi'}).id,'S047')
const saved={id:'legacy',group:'Khoravar',sex:'Féminin',seed:'avant',folio:4,photo:'data:image/jpeg;base64,PERSONNEL'}
hydrate({},[saved],true)
assert.equal(saved.folio,4)
assert.equal(portraitFor(saved).id,'S042')
assert.equal(portraitMode(saved),'photo')
assert.match(thumb(saved,'med'),/PERSONNEL/)
saved.portraitMode='arcane'
assert.match(thumb(saved,'med'),/S042.webp/)
assert.ok(saved.photo.includes('PERSONNEL'))
saved.portraitMode='initials'
assert.match(thumb(saved,'med'),/crest/)
saved.portraitMode='photo'
assert.match(thumb(saved,'med'),/PERSONNEL/)
assert.equal(saved.folio,4)
const changed={...saved,portraitMode:'arcane',group:'Nain',sex:'Féminin'}
assert.equal(portraitFor(changed).id,'S006')
all=[saved];p=saved
const backup=JSON.parse(JSON.stringify(exportData()))
hydrate(backup,backup.items,true)
assert.equal(backup.items[0].photo,saved.photo)
assert.equal(backup.items[0].folio,4)
assert.equal(backup.items[0].portraitMode,'photo')
assert.equal(backup.portraitSet,3)
`,ctx)
const page=read('dist/index.html')
const resources=[...page.matchAll(/url\("\.\/art\/([\w]+\.webp)"\)/g)].map(m=>m[1])
assert.equal(new Set(resources).size,21)
for(const name of resources){
 const bytes=fs.readFileSync(__dirname+'/../dist/art/'+name)
 assert.equal(bytes.toString('ascii',8,12),'WEBP')
 assert.deepEqual(bytes,fs.readFileSync(__dirname+'/../art/'+name))
}
const rows=JSON.parse(read('silhouettes.json'))
for(const row of rows){
 const bytes=fs.readFileSync(__dirname+'/../dist/'+row.image)
 assert.equal(bytes.toString('ascii',8,12),'WEBP')
 assert.deepEqual(bytes,fs.readFileSync(__dirname+'/../'+row.image))
}
console.log('160 décors, 33 catégories, 81 silhouettes, 84 choix automatiques, photos personnelles et références des sauvegardes vérifiés.')
