(() => {
  'use strict';
  const badge=document.getElementById('nirvoOfflineStatus');
  let offlineReady=false;
  const update=()=>{
    if(!badge)return;
    const online=navigator.onLine;
    badge.textContent=online?(offlineReady?'Online · Offline ready':'Online · Preparing offline'): (offlineReady?'Offline mode':'Offline setup needed');
    badge.dataset.state=online?'online':'offline';
    badge.title=offlineReady?(online?'Connection available. Cached NIRVO pages are ready for offline use.':'No internet connection. Cached NIRVO pages and local study tools remain available.'):'Open NIRVO while connected and keep it open until offline setup finishes.';
  };
  window.addEventListener('online',update);
  window.addEventListener('offline',update);
  update();
  if('serviceWorker' in navigator && location.protocol!=='file:'){
    window.addEventListener('load',async()=>{
      try{
        await navigator.serviceWorker.register('./service-worker.js');
        await navigator.serviceWorker.ready;
        offlineReady=true;
        update();
      }catch(error){
        offlineReady=false;
        if(badge)badge.textContent=navigator.onLine?'Online · Offline setup unavailable':'Offline · reconnect to prepare';
      }
    },{once:true});
  }else if(badge){
    badge.textContent='Offline setup needs a supported browser';
  }
})();
