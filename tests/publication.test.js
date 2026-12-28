const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(__dirname+'/../'+name,'utf8')
const ctx=vm.createContext({console,assert,structuredClone,location:{protocol:"file:",hostname:""},document:{getElementById:()=>({})}})
for(const code of ["const {groups,labels,banks,rep}="+read('registre.json'),"const inkRows="+read('bibliotheque.json')+",inkMedia=null",read('portraits.js'),...['moteur','collectifs','interface','atelier','palais','liens','chronique','campagne','installation','atlas'].map(f=>read(f+'.js'))])vm.runInContext(code,ctx)
vm.runInContext(`
for(const place of locales){
 context=place;refill()
 if(proposals.length!==6||proposals.some(x=>!engine.defaults(place)[x.group]))throw Error(place)
}
context='Dorwine'
const crew=parties.batch({type:1,seed:'audit',place:context,count:5,group:'Nain'})
all=crew.people.map((q,i)=>({...q,id:'n'+i,touch:i,team:'t'}));p=all[3]
companies=[{id:'t',name:'Famille',type:'Famille',seed:'audit',place:context,goal:'A',problem:'B'}]
ties=crew.links.map(x=>({...x,a:all[x.a].id,b:all[x.b].id}))
const backup=structuredClone(exportData())
const original=JSON.parse(JSON.stringify(backup))
hydrate(backup,backup.items,true)
assert.deepEqual(JSON.parse(JSON.stringify(exportData())),original)
let failed=false
try{hydrate({...backup,ties:[{a:'n0',b:'absent',type:1,note:''}]},all,true)}catch{failed=true}
assert.ok(failed);assert.deepEqual(JSON.parse(JSON.stringify(exportData())),original)
if(Object.keys(npc(p)).sort().join()!=='fears,hides,identity,knows,name,role,trait,wants')throw Error('Cockpit')
`,ctx)
console.log('960 propositions dans 160 lieux, export Cockpit, journal vide, galerie et rejet des liens invalides vérifiés.')
const scope='https://exemple.invalid/PNJ-Cr-ation/',events={},cache=new Map()
let offline=false
const sw=vm.createContext({URL,Response,fetch:async url=>{
 if(offline)throw Error()
 const file=url.slice(scope.length)||'index.html'
 return new Response(fs.readFileSync(__dirname+'/../dist/'+file))
},caches:{keys:async()=>[],open:async()=>({put:async(k,v)=>cache.set(k,v),match:async k=>cache.get(k)})},
 self:{registration:{scope},location:new URL(scope),clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(k,fn)=>events[k]=fn}})
vm.runInContext(read('sw.js'),sw)
async function test(){
 for(const k of ['install','activate'])await events[k]({waitUntil:p=>p})
 const ink=JSON.parse(read('bibliotheque.json'))
 assert.equal(cache.size,32+ink.length*2)
 for(const r of ink){
  for(const path of [r.image,r.thumbnail])assert.ok(cache.has(scope+path),path)
 }
 offline=true
 for(const url of [scope,scope+'index.html',scope+'art/geo19.webp',scope+'art/face23.webp',scope+ink[0].thumbnail,scope+ink.at(-1).image]){
  let promise;events.fetch({request:{url,method:'GET'},respondWith:p=>{promise=p}});const page=await promise
  assert.ok(page&&page.ok)
 }
 assert.equal(events.fetch({request:{url:scope+'galerie.json',method:'GET'},respondWith:()=>{throw Error('Interception non prévue')}}),undefined)
 console.log('Cache hors ligne simulé sur '+cache.size+' ressources, racine et sous-dossier. Aucun fichier de galerie intercepté.')
}
test().catch(e=>{console.error(e);process.exitCode=1})
