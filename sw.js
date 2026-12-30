const PREFIX='party-game-v1-'+self.registration.scope+'-'
const VERSION='1.7.1'
const CACHE=PREFIX+VERSION
self.addEventListener('message',e=>{
  if(e.data?.type==='VERSION')e.ports[0]?.postMessage({version:VERSION})
})
const assets=['./','./index.html','./styles.css?v=171','./locale.js?v=171','./updates.js?v=171','./app.js?v=171','./sound.js?v=171','./audio-clips.js?v=171','./manifest.webmanifest','./icon-192.png','./icon-512.png']
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(CACHE)
  const items=await Promise.all(assets.map(async path=>{
    const request=new Request(new URL(path,self.registration.scope),{cache:'reload'})
    const response=await fetch(request)
    if(!response.ok)throw Error('Asset unavailable')
    if((path==='./'||path==='./index.html')&&
       !(await response.clone().text()).includes('data-version="'+VERSION+'"'))throw Error('Release pending')
    return [request,response]
  }))
  await Promise.all(items.map(([request,response])=>cache.put(request,response)))
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE)
    const hit=await cache.match(e.request,{ignoreSearch:true})
    return hit||fetch(e.request)
  })())
})
