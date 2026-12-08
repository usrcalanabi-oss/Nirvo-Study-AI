/* NIRVO Study AI offline app shell. Same-origin GET assets only. */
const CACHE_NAME='nirvo-study-shell-v1';
const ROOT='./';
const isLocalAsset=(value,base)=>{try{const u=new URL(value,base);return u.origin===self.location.origin&&u.protocol.startsWith('http:')&&!u.pathname.includes('/api/');}catch{return false;}};
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const page=await fetch(ROOT,{cache:'reload'});
    if(page.ok){
      await cache.put(ROOT,page.clone());
      const html=await page.clone().text();
      const refs=[...html.matchAll(/(?:src|href)=["']([^"'#]+)["']/gi)].map(m=>m[1]).filter(v=>isLocalAsset(v,self.location.href));
      const unique=[...new Set(refs)];
      await Promise.allSettled(unique.map(async url=>{
        const response=await fetch(url,{cache:'reload'});
        if(response.ok&&response.type==='basic')await cache.put(url,response);
      }));
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith('nirvo-study-shell-')&&k!==CACHE_NAME).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      try{
        const fresh=await fetch(request);
        if(fresh.ok){const cache=await caches.open(CACHE_NAME);await cache.put(ROOT,fresh.clone());}
        return fresh;
      }catch{
        return (await caches.match(request))||(await caches.match(ROOT))||new Response('NIRVO is offline. Open it once while connected to prepare offline access.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
      }
    })());
    return;
  }
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const cached=await cache.match(request);
    if(cached)return cached;
    try{
      const response=await fetch(request);
      if(response.ok&&response.type==='basic')await cache.put(request,response.clone());
      return response;
    }catch{
      return new Response('',{status:504,statusText:'Offline resource unavailable'});
    }
  })());
});
