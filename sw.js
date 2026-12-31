const cacheName='oboi-v5.73'
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(['./','./index.html','./icon.svg?v=16','./kitten-180.png','./kitten-192.png','./kitten-512.png','./app.webmanifest','./air.css?v=frog1','./desktop.css?v=17','./cat.js?v=fx3','./mascot.js?v=8','./frog.png?v=3','./pdf.js?v=6','./lunch-rain.js?v=1'])
 // Optional artwork must never block installation.
 await cache.add('./pixelfx/atlas.png?v=2').catch(()=>{})
 await cache.add('./pixelfx/pond.png?v=2').catch(()=>{})
 await cache.add('./guests.json').catch(()=>{})
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('oboi-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
 const cache=await caches.open(cacheName)
 const key=req.mode==='navigate'?self.registration.scope:u.href
 if(u.pathname.endsWith("/guests.json")){const hit=await cache.match(key);if(hit)return hit}
 try{
 const res=await fetch(req,req.mode==='navigate'?{cache:'no-cache'}:{})
 if(res.ok&&(!req.mode||req.mode!=='navigate'||res.headers.get('content-type')?.includes('text/html')))await cache.put(key,res.clone())
 return res
 }catch{return await cache.match(key)||Response.error()}
 })())
})
