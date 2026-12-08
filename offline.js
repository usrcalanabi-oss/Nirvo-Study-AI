(() => {
  'use strict';

  const badge = document.getElementById('nirvoOfflineStatus');
  let registration = null;
  let offlineReady = false;

  const appUrl = () => registration
    ? new URL('./', registration.scope).href
    : new URL('./', document.baseURI).href;

  const checkOfflineReady = async () => {
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller || !('caches' in window)) {
      return false;
    }
    try {
      return Boolean(await caches.match(appUrl()));
    } catch {
      return false;
    }
  };

  const update = () => {
    if (!badge) return;
    const online = navigator.onLine;
    const controlled = 'serviceWorker' in navigator && Boolean(navigator.serviceWorker.controller);

    if (online) {
      badge.textContent = offlineReady
        ? 'Online · Offline ready'
        : (controlled ? 'Online · Preparing offline' : 'Online · Reload once for offline');
    } else {
      badge.textContent = offlineReady ? 'Offline mode' : 'Offline setup needed';
    }

    badge.dataset.state = online ? 'online' : 'offline';
    badge.title = offlineReady
      ? (online
          ? 'NIRVO app shell is cached and this tab is controlled. You can reopen it offline in this browser.'
          : 'No internet connection. The cached NIRVO app shell is available; some online features will not work.')
      : (online
          ? 'Keep NIRVO open while connected. If this says Reload once, refresh the page once while online.'
          : 'Connect to the internet, open NIRVO, and wait for Offline ready before disconnecting.');
  };

  const refreshReadiness = async () => {
    offlineReady = await checkOfflineReady();
    update();
  };

  window.addEventListener('online', refreshReadiness);
  window.addEventListener('offline', update);

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.addEventListener('controllerchange', refreshReadiness);

    window.addEventListener('load', async () => {
      try {
        registration = await navigator.serviceWorker.register('./service-worker.js');
        await navigator.serviceWorker.ready;
        await refreshReadiness();
      } catch (error) {
        offlineReady = false;
        if (badge) {
          badge.textContent = navigator.onLine
            ? 'Online · Offline setup unavailable'
            : 'Offline · reconnect to prepare';
          badge.title = 'The browser could not install NIRVO offline support. Open the site online and try again.';
        }
      }
    }, { once: true });
  } else if (badge) {
    badge.textContent = 'Offline setup needs a supported browser';
  }

  update();
})();
