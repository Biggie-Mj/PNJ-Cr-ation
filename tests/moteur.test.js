const assert=require('node:assert/strict')
const data=require('../registre.json')
const {groups,banks:B,rep}=data
const E=require('../moteur.js')(data)
let total=0
assert.equal(Object.keys(groups).length,42)
assert.equal(rep.length,210)
assert.equal(Object.keys(B).length,69)
assert.equal(Object.values(B).flat().length,9561)
assert.equal(E.byID.size,9561)
assert.equal(new Set(Object.values(groups).flat().flatMap(row=>row.slice(1).map(E.canon))).size,25200)
function validate(q){
  assert.deepEqual(E.check(q).filter(x=>!x.includes('Kheltari')),[],q.name)
  const met=E.byID.get(q.refs.MET)
  assert.equal(q.refs.PR,met[2].split(' · ').at(-1))
  assert.equal(E.byID.get(q.refs.PHY)[2],q.group)
  for(const k of E.story)if(q.refs[k])assert.equal(E.byID.get(q.refs[k])[2],q.theme)
  if(q.RUM)assert.ok(E.byID.get(q.refs.RUM)[2].startsWith(q.GEO))
  if(q.refs.MET==='MET-251'){assert.equal(q.group,'Khoravar');assert.equal(q.refs.MAR,'MAR-006')}
  if(q.group==='Forgelier')assert.ok(E.byID.get(q.refs.MAN)[2].includes('Forgelier'))
  if(q.group==='Illithid')assert.ok(E.byID.get(q.refs.VOI)[2].includes('mentale'))
  total++
}
for(const [g,m,range,origin] of rep){
  const rows=groups[g]
  assert.equal(rows.length,200)
  assert.equal(rows.filter(row=>row[0]===origin).length,40)
  for(const sex of ['Féminin','Masculin']){
    const args={group:g,origin,sex,deep:true,seed:g+m+sex}
    const q=E.generate(args)
    assert.deepEqual(q,E.generate(args))
    assert.ok(rows.some((a,i)=>a[0]===origin&&rows.some((b,j)=>{
      const step=g==='Aarakocra'?20:40
      if(Math.floor(i/step)!==Math.floor(j/step))return false
      let parts=[a[sex==='Masculin'?1:2],b[3]]
      if(g==='Humain d’Aen')parts.reverse()
      return parts.join(' ')===q.name
    })))
    validate(q)
  }
}
for(const [job] of B.MET)validate(E.generate({job,seed:job,deep:true}))
for(const [id,place] of B.GEO)for(let i=0;i<6;i++)validate(E.generate({seed:id+i,place,deep:!!(i%2)}))
const used=[]
for(let i=0;i<100;i++){
  const q=E.generate({place:'Fours de Nacre',group:'Humain',origin:'Aundair',sex:'Féminin',seed:'J',theme:'Disparition'},used)
  assert.ok(!used.some(u=>u.name===q.name))
  assert.equal(q.theme,'Disparition')
  assert.equal(q.GEO,'Fours de Nacre')
  used.unshift(q)
  validate(q)
}
assert.throws(()=>E.generate({job:'MET-251',group:'Naga'}))
assert.throws(()=>E.generate({group:'Nain',origin:'Aundair'}))
const custom=E.generate({group:'Nain',seed:'test'})
custom.PR='Profil manuel';custom.lock.PR=true
E.assign(custom,'MET',B.MET[250])
assert.equal(custom.PR,'Profil manuel')
assert.ok(E.check(custom).length)
console.log(total+' générations vérifiées, 210 milieux, 500 métiers, 160 lieux et 100 noms distincts sur une série de tirages.')
