(() => {
  'use strict';

  const badge = document.getElementById('nirvoOfflineStatus');
  let registration = null;
  let offlineReady = false;

  const appUrl = () => registration
    ? new URL('./', registration.scope).href
    : new URL('./', document.baseURI).href;

  const checkOfflineReady = async () => {
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller || !('caches' in window)) return false;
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
    badge.textContent = online
      ? (offlineReady ? 'Online · Offline ready' : (controlled ? 'Online · Preparing offline' : 'Online · Reload once for offline'))
      : (offlineReady ? 'Offline mode' : 'Offline setup needed');
    badge.dataset.state = online ? 'online' : 'offline';
    badge.title = offlineReady
      ? (online
          ? 'The current NIRVO app shell is cached and this tab is controlled. You can reopen it offline in this browser.'
          : 'No internet connection. The cached NIRVO app shell is available; online features will not work.')
      : (online
          ? 'Keep NIRVO open while connected until offline setup finishes. If this says Reload once, refresh while online.'
          : 'Connect to the internet, open NIRVO, and wait for Offline ready before disconnecting.');
  };

  const refreshReadiness = async () => {
    offlineReady = await checkOfflineReady();
    update();
  };

  const waitForActivation = worker => new Promise((resolve, reject) => {
    if (!worker || worker.state === 'activated') return resolve();
    if (worker.state === 'redundant') return reject(new Error('Offline worker update failed'));
    const onChange = () => {
      if (worker.state === 'activated') {
        worker.removeEventListener('statechange', onChange);
        resolve();
      } else if (worker.state === 'redundant') {
        worker.removeEventListener('statechange', onChange);
        reject(new Error('Offline worker update failed'));
      }
    };
    worker.addEventListener('statechange', onChange);
  });

  window.addEventListener('online', refreshReadiness);
  window.addEventListener('offline', update);

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.addEventListener('controllerchange', refreshReadiness);
    window.addEventListener('load', async () => {
      try {
        registration = await navigator.serviceWorker.register('./service-worker.js');
        // Force an update check so an older installed worker is replaced by the offline-first version.
        await registration.update();
        if (registration.installing) await waitForActivation(registration.installing);
        await navigator.serviceWorker.ready;
        await refreshReadiness();
      } catch (error) {
        offlineReady = false;
        if (badge) {
          badge.textContent = navigator.onLine ? 'Online · Offline setup unavailable' : 'Offline · reconnect to prepare';
          badge.title = 'The browser could not install the latest NIRVO offline support. Open the site online and try again.';
        }
      }
    }, { once: true });
  } else if (badge) {
    badge.textContent = 'Offline setup needs a supported browser';
  }

  update();
})();
