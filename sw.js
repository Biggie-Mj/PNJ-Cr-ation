const scope=self.registration.scope
const prefix='visages:'+scope+':'
const cacheId=prefix+'0.5.1'
const at=s=>new URL(s,scope).href
const bundle=['index.html','app.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png'].map(at)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const responses=await Promise.all(bundle.map(async url=>{
  const response=await fetch(url===bundle[0]?scope:url,{cache:'reload',credentials:'same-origin'})
  if(!response.ok||response.redirected)throw Error('Fichier indisponible')
  if(url===bundle[0]&&!(await response.clone().text()).includes('name="visages-version" content="0.5"'))throw Error('Page inattendue')
  if(url!==bundle[0]&&response.headers.get('content-type')?.includes('text/html'))throw Error('Ressource inattendue')
  return response
 }))
 const cache=await caches.open(cacheId)
 await Promise.all(bundle.map((url,i)=>cache.put(url,responses[i])))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==cacheId)await caches.delete(id)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 if(url.search||url.origin!==self.location.origin)return
 const key=url.href===scope?bundle[0]:url.href
 if(!bundle.includes(key))return
 event.respondWith((async()=>{
  try{
   const response=await fetch(event.request)
   if(response.status<500)return response
  }catch{}
  return await (await caches.open(cacheId)).match(key)||Response.error()
 })())
})
