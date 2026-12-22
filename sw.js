// NeuroZen Silent Update: never reload or take over active sessions.
const CACHE='neurozen-silent-81';
const CORE=['./','./index.html','./icon.svg','./manifest.webmanifest','./living-worlds%281%29%20%281%29.css?v=65'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(url=>new Request(url,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('neurozen-')&&k!==CACHE).map(k=>caches.delete(k))))));
// No skipWaiting, clients.claim or forced reload: existing sessions finish normally.
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||req.headers.has('range'))return;
 const scope=new URL(self.registration.scope);
 if(!url.pathname.startsWith(scope.pathname))return;
 const main=req.mode==='navigate'&&(url.pathname===scope.pathname||url.pathname===scope.pathname+'index.html');
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(req,main?{cache:'no-cache'}:undefined);
   if(response.ok&&response.status===200){
    try{await cache.put(main?new URL('index.html',scope).href:req,response.clone());}catch(err){}
   }
   return response;
  }catch(err){
   return await cache.match(main?new URL('index.html',scope).href:req)||Response.error();
  }
 })());
});
