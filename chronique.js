// Journal privé. L'état courant est recalculé à partir de l'historique.
function Chronique(){
 const attitudes=['','Allié','Favorable','Neutre','Méfiant','Hostile']
 const situation=['','En activité','Blessé','En fuite','Captif','Disparu','Mort','Revenu']
 const roles=['','Membre','Dirigeant','Agent secret','Contact','Rival','A quitté la faction']
 const fields='id who date session action result attitude state faction rank todo due'.split(' ')
 const key=s=>s.trim().replace(/\s+/g,' ').toLocaleLowerCase('fr')
 const validDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
 function read(rows,ids,prior=[]){
   if(!Array.isArray(rows))throw Error('Journal invalide')
   const seen=new Set(),known=new Set(prior.map(x=>x.id)),next=[]
   for(const e of rows){
     if(!e||!fields.every(k=>typeof e[k]==='string')||!e.id||!ids.has(e.who)||seen.has(e.id)
       ||!validDay(e.date)||!Number.isSafeInteger(e.stamp)||e.stamp<0||typeof e.done!=='boolean'
       ||!Array.isArray(e.others)||new Set(e.others).size!==e.others.length||e.others.some(x=>x===e.who||!ids.has(x))
       ||!attitudes.includes(e.attitude)||!situation.includes(e.state)||!roles.includes(e.rank)||!!key(e.faction)!==!!e.rank
       ||(e.due&&(!validDay(e.due)||!e.todo))||(!e.todo&&e.done)
       ||![e.action,e.result,e.attitude,e.state,e.rank,e.todo].some(x=>x.trim()))throw Error('Événement invalide')
     seen.add(e.id)
     if(!known.has(e.id))next.push({...Object.fromEntries(fields.map(k=>[k,e[k]])),others:[...e.others],stamp:e.stamp,done:e.done})
   }
   return [...prior,...next].sort((a,b)=>b.date.localeCompare(a.date)||b.stamp-a.stamp||b.id.localeCompare(a.id))
 }
 function profile(rows,who){
   const log=rows.filter(e=>e.who===who||e.others.includes(who)),owned=log.filter(e=>e.who===who),aff=new Map()
   for(const e of owned)if(e.faction&&!aff.has(key(e.faction)))aff.set(key(e.faction),e)
   return {log,attitude:owned.find(e=>e.attitude)?.attitude||'',state:owned.find(e=>e.state)?.state||'',
    factions:[...aff.values()].filter(e=>e.rank!==roles.at(-1)),open:owned.filter(e=>e.todo&&!e.done)}
 }
 return {read,profile,key,attitudes,situation,roles}
}
if(typeof module!=='undefined')module.exports=Chronique
