/* NIRVO Study AI offline app shell. Cache the absolute app URL for reliable navigation fallback. */
const CACHE_NAME = 'nirvo-study-shell-v2';
const APP_URL = new URL('./', self.registration.scope).href;

const isLocalAsset = (value, base) => {
  try {
    const url = new URL(value, base);
    return url.origin === self.location.origin &&
      (url.protocol === 'https:' || url.protocol === 'http:') &&
      !url.pathname.includes('/api/');
  } catch {
    return false;
  }
};

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const page = await fetch(APP_URL, { cache: 'reload' });
    if (!page.ok) throw new Error('Could not download the NIRVO app shell');
    await cache.put(APP_URL, page.clone());

    const html = await page.clone().text();
    const refs = [...html.matchAll(/(?:src|href)=["']([^"'#]+)["']/gi)]
      .map(match => match[1])
      .filter(value => isLocalAsset(value, APP_URL));
    const unique = [...new Set(refs)];

    await Promise.allSettled(unique.map(async value => {
      const url = new URL(value, APP_URL).href;
      const response = await fetch(url, { cache: 'reload' });
      if (response.ok && response.type === 'basic') {
        await cache.put(url, response);
      }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('nirvo-study-shell-') && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        if (fresh.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(APP_URL, fresh.clone());
        }
        return fresh;
      } catch {
        const cached = await caches.match(APP_URL) || await caches.match(request);
        return cached || new Response(
          'NIRVO is offline. Connect once and wait for “Offline ready” to prepare this device.',
          { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
        );
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') {
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      return new Response('', { status: 504, statusText: 'Offline resource unavailable' });
    }
  })());
});
