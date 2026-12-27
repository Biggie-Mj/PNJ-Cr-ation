const assert=require('node:assert/strict')
const data=require('../registre.json')
const E=require('../moteur')(data), C=require('../collectifs')(E,data)
let total=0,sets=0
function exercise(o){
 const draft=C.batch(o)
 assert.deepEqual(draft,C.batch(o))
 const {people,links}=draft
 assert.equal(people.length,o.count)
 assert.equal(new Set(people.map(q=>E.canon(q.name))).size,o.count)
 assert.equal(new Set(people.map(q=>q.MOT)).size,o.count)
 assert.equal(people[0].MOT,draft.goal)
 const reached=new Set([0])
 for(const e of links){
   assert.ok(people[e.a]&&people[e.b]&&e.a!==e.b&&C.types[e.type]&&e.note)
   if(reached.has(e.a))reached.add(e.b)
 }
 assert.equal(reached.size,o.count)
 for(const q of people){
   assert.equal(q.GEO,o.place)
   assert.equal(q.PRO,draft.problem)
   assert.deepEqual(E.check(q),[])
   if(o.type===1){
     assert.equal(q.group,people[0].group)
     assert.equal(q.origin,people[0].origin)
     const kin=people[0].FAM.split(' · ').at(-1)
     const rows=data.groups[q.group],i=rows.findIndex(x=>x[3]===kin),step=q.group==='Aarakocra'?20:40
     assert.ok(rows.some((x,j)=>Math.floor(j/step)===Math.floor(i/step)&&x[0]===q.origin&&
      (q.group==='Humain d’Aen'?[kin,x[q.sex==='Féminin'?2:1]]:[x[q.sex==='Féminin'?2:1],kin]).join(' ')===q.name))
   }
   total++
 }
 sets++
}
for(const type of C.crews.keys())for(const count of [2,6,20])exercise({type,count,place:'Camp du Dernier Feu',seed:type+'-'+count})
for(const group of Object.keys(data.groups))exercise({type:1,group,count:20,place:'Cour impériale',seed:group})
const area=E.zone('Dorwine',true),city=E.zone('Barakib')
const original=E.distribution('Barakib')
for(const x of [{},{Nain:0},{Humain:-2},{Foo:5},{Humain:1.2},{Nain:1001}])assert.throws(()=>E.setWeights(city,x))
E.setWeights(area,{Nain:3,Gnome:1})
assert.equal(E.distribution('Barakib').source,area)
let dwarves=0
for(let i=0;i<1000;i++){
 const q=E.generate({place:'Barakib',seed:'ratio'+i})
 assert.ok(['Nain','Gnome'].includes(q.group))
 if(q.group==='Nain')dwarves++
}
assert.ok(dwarves>690&&dwarves<810)
E.setWeights(city,{Forgelier:1})
assert.throws(()=>E.generate({place:'Barakib',job:'MET-488'}))
assert.equal(E.generate({place:'Barakib',group:'Gnome'}).group,'Gnome')
assert.ok(C.batch({type:0,place:'Barakib',count:10,seed:'local'}).people.every(x=>x.group==='Forgelier'))
E.setWeights(city,null)
assert.equal(E.distribution('Barakib').source,area)
E.setWeights(area,null)
assert.deepEqual(E.distribution('Barakib'),original)
console.log(sets,'groupes,',total,'PNJ, 42 peuples. Pondération 3/1 →',dwarves,'nains sur 1 000.')
