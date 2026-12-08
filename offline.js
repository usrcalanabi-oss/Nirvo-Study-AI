(() => {
  'use strict';
  const badge=document.getElementById('nirvoOfflineStatus');
  const update=()=>{
    if(!badge)return;
    const online=navigator.onLine;
    badge.textContent=online?'Online · Offline-ready after setup':'Offline mode';
    badge.dataset.state=online?'online':'offline';
    badge.title=online?'Connection available. Core files are cached for offline use.':'No internet connection. Cached NIRVO pages and features remain available.';
  };
  window.addEventListener('online',update);
  window.addEventListener('offline',update);
  update();
  if('serviceWorker' in navigator && location.protocol!=='file:'){
    window.addEventListener('load',async()=>{
      try{
        const registration=await navigator.serviceWorker.register('./service-worker.js');
        await registration.update().catch(()=>{});
        if(badge&&navigator.onLine)badge.textContent='Online · Offline setup ready';
      }catch(error){
        if(badge)badge.textContent=navigator.onLine?'Online · Offline setup unavailable':'Offline · reconnect to prepare';
      }
    },{once:true});
  }else if(badge){
    badge.textContent='Offline setup needs a supported browser';
  }
})();
