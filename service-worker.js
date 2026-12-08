/* NIRVO Study AI offline-first app shell. */
const CACHE_NAME='nirvo-study-shell-v3';
const APP_SHELL_URL=new URL('./',self.registration.scope).href;
const OFFLINE_URL=new URL('offline.html',self.registration.scope).href;

const isLocalAsset=(value,base)=>{
  try{
    const u=new URL(value,base);
    return u.origin===self.location.origin&&(u.protocol==='https:'||u.protocol==='http:')&&!u.pathname.includes('/api/');
  }catch{return false;}
};

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const page=await fetch(APP_SHELL_URL,{cache:'reload'});
    if(!page.ok)throw new Error('Could not download NIRVO app shell');
    await cache.put(APP_SHELL_URL,page.clone());
    const html=await page.clone().text();
    const refs=[...html.matchAll(/(?:src|href)=[\"']([^\"'#]+)[\"']/gi)]
      .map(m=>m[1]).filter(v=>isLocalAsset(v,APP_SHELL_URL));
    await Promise.allSettled([...new Set(refs)].map(async value=>{
      const url=new URL(value,APP_SHELL_URL).href;
      const response=await fetch(url,{cache:'reload'});
      if(response.ok&&response.type==='basic')await cache.put(url,response);
    }));
    try{
      const fallback=await fetch(OFFLINE_URL,{cache:'reload'});
      if(fallback.ok)await cache.put(OFFLINE_URL,fallback);
    }catch{}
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
      const cache=await caches.open(CACHE_NAME);
      const saved=await cache.match(APP_SHELL_URL)||await cache.match(request);
      if(saved)return saved;
      try{
        const fresh=await fetch(request);
        if(fresh.ok)await cache.put(APP_SHELL_URL,fresh.clone());
        return fresh;
      }catch{
        return await cache.match(OFFLINE_URL)||new Response('NIRVO is not saved for offline use yet. Connect once and open the app to prepare this device.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
      }
    })());
    return;
  }

  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const saved=await cache.match(request);
    if(saved)return saved;
    try{
      const response=await fetch(request);
      if(response.ok&&response.type==='basic')await cache.put(request,response.clone());
      return response;
    }catch{
      return new Response('',{status:504,statusText:'Offline resource unavailable'});
    }
  })());
});
