const CACHE_NAME = 'historystep-cache-v32-boot-recovery-fix';
const DYNAMIC_CACHE = 'historystep-dynamic-v32-boot-recovery-fix';

const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.svg',
  '/icon-512.svg',
  '/data/database_index.json',
];

function isHtmlContentType(res) {
  return Boolean(
    res && (res.headers.get('content-type') || '').toLowerCase().includes('text/html'),
  );
}

function expectsNonHtmlAsset(pathname) {
  return /\.(?:m?js|css|json|webp|png|jpe?g|gif|svg|ico|woff2?|ttf|otf|map)$/i.test(
    String(pathname || ''),
  );
}

function makeRetiredAsset404() {
  return new Response('Asset retired after deployment', {
    status: 404,
    statusText: 'Not Found',
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

// Install Event: Precache core assets with resilient per-item handling
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing version:', CACHE_NAME);
  self.skipWaiting();

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Precaching core shell assets...');
      return Promise.allSettled(
        CORE_ASSETS.map((asset) =>
          fetch(new Request(asset, { cache: 'no-cache' }))
            .then((res) => {
              if (!res || !res.ok) {
                throw new Error(`HTTP ${res ? res.status : 'error'}`);
              }
              if (expectsNonHtmlAsset(asset) && isHtmlContentType(res)) {
                throw new Error('Unexpected text/html response for non-HTML core asset');
              }
              return cache.put(asset, res);
            })
            .catch((err) => {
              console.warn(`[Service Worker] Failed to precache ${asset}:`, err.message);
            }),
        ),
      );
    }),
  );
});

  // Activate Event: Delete all old caches immediately
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating version:', CACHE_NAME);
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME && cacheName !== DYNAMIC_CACHE) {
              console.log('[Service Worker] Removing outdated cache:', cacheName);
              return caches.delete(cacheName);
            }
          }),
        );
      })
      .then(() => self.clients.claim()),
  );
});

// Message Event: Pre-save a curriculum unit offline on pupil/teacher demand
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'SAVE_UNIT_OFFLINE' || !data.unitId) return;

  const cleanUnitId = String(data.unitId)
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanUnitId) return;

  const sendReply = async (payload) => {
    if (event.source && typeof event.source.postMessage === 'function') {
      event.source.postMessage(payload);
      return;
    }
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    clients.forEach((client) => client.postMessage(payload));
  };

  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(DYNAMIC_CACHE);
        const assetUrls = [`/data/${cleanUnitId}.json`, '/data/database_index.json'];

        await Promise.all(
          assetUrls.map(async (assetUrl) => {
            const response = await fetch(assetUrl, { cache: 'no-cache' });
            if (!response || response.status !== 200) {
              throw new Error(`HTTP ${response ? response.status : 'error'} for ${assetUrl}`);
            }
            await cache.put(assetUrl, response.clone());
          }),
        );

        await sendReply({ type: 'UNIT_SAVED_OFFLINE', unitId: cleanUnitId, ok: true });
      } catch (err) {
        console.warn('[Service Worker] SAVE_UNIT_OFFLINE error:', err);
        await sendReply({
          type: 'UNIT_SAVED_OFFLINE',
          unitId: cleanUnitId,
          ok: false,
          error: err && err.message ? err.message : 'Offline save failed',
        });
      }
    })(),
  );
});

// Fetch Event: Resilient hybrid caching strategy
self.addEventListener('fetch', (event) => {
  // Only intercept GET requests
  if (event.request.method !== 'GET') return;

  // Handle Chrome DevTools bug
  if (event.request.cache === 'only-if-cached' && event.request.mode !== 'same-origin') {
    return;
  }

  const url = new URL(event.request.url);

  // Bypass entirely on localhost/127.0.0.1 for live development
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
    return;
  }

  // Never intercept or cache chess sync API or netlify functions (strictly no-cache)
  if (
    url.pathname.includes('chess_sync') ||
    url.pathname.startsWith('/.netlify/') ||
    url.pathname.startsWith('/api/')
  ) {
    return;
  }

  // Skip Chrome extensions and non-http schemes
  if (!url.protocol.startsWith('http')) return;

  // Never intercept cross-origin requests (e.g. Cloudflare Web Analytics beacon.min.js, Cloudflare R2 media CDN,
  // or click-to-load embeds): prevents duplicate Service Worker Stale-While-Revalidate fetches, CacheStorage pollution,
  // SRI hash mismatches, and HTTP 206 byte-range interference.
  if (url.origin !== self.location.origin) {
    return;
  }

  // Never intercept /pdfs/*, /audio/*, /units/*, or HTTP Range requests so iOS Safari WebKit <audio>, PDF viewers, and standalone visual story sheets always fetch fresh from network
  if (
    url.pathname.startsWith('/pdfs/') ||
    url.pathname.startsWith('/audio/') ||
    url.pathname.startsWith('/units/') ||
    event.request.headers.has('range')
  ) {
    return;
  }

  // Never intercept Cloudflare R2 audio CDN or /audio/* streams so native HTMLAudioElement can stream HTTP 206 byte ranges cleanly
  if (
    url.hostname === 'media.historystep.co.uk' ||
    url.hostname === 'media.historyrevisionhub.co.uk' ||
    url.pathname.startsWith('/audio/')
  ) {
    return;
  }

  // 1. Navigation Requests (HTML SPA Pages): Network-First
  // Guarantees online pupils always get the fresh index.html pointing to current Vite asset hashes.
  // Falls back to cached index.html only when truly offline (e.g. coach trip with no signal).
  const isNavigate = event.request.mode === 'navigate';
  const isHtmlRequest =
    url.pathname === '/' ||
    url.pathname === '/index.html' ||
    (event.request.headers.get('accept') &&
      event.request.headers.get('accept').includes('text/html'));

  if (isNavigate || isHtmlRequest) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            isHtmlContentType(networkResponse)
          ) {
            const responseToCache = networkResponse.clone();
            caches.open(DYNAMIC_CACHE).then((cache) => {
              if (!url.searchParams.has('_r')) {
                cache.put(event.request, responseToCache.clone());
              }
              if (url.pathname === '/' || url.pathname === '/index.html') {
                cache.put('/index.html', responseToCache.clone());
                cache.put('/', responseToCache);
              }
            });
          }
          return networkResponse;
        })
        .catch(async () => {
          console.warn('[Service Worker] Offline navigation fallback for:', event.request.url);
          const cached =
            (await caches.match(event.request, { ignoreSearch: true })) ||
            (await caches.match('/index.html')) ||
            (await caches.match('/'));
          if (cached) return cached;
          throw new Error('Offline and no cached index.html found');
        }),
    );
    return;
  }

  // 2. Network-First for curriculum JSON (database.json & /data/*.json):
  // Always revalidate live curriculum data when online (supports fast 304 ETag); fallback to cache offline.
  if (url.pathname.includes('database.json') || url.pathname.startsWith('/data/')) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            !isHtmlContentType(networkResponse)
          ) {
            const cloneForReq = networkResponse.clone();
            const cloneForDb = url.pathname.includes('database.json')
              ? networkResponse.clone()
              : null;
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(event.request, cloneForReq);
              if (cloneForDb) {
                cache.put('/database.json', cloneForDb);
              }
            });
          }
          return networkResponse;
        })
        .catch(async () => {
          console.warn('[Service Worker] Offline fallback for curriculum JSON:', url.pathname);
          const cached =
            (await caches.match(event.request, { ignoreSearch: true })) ||
            (url.pathname.includes('database.json') ? await caches.match('/database.json') : null);
          if (cached) return cached;
          throw new Error(`Offline and no cached curriculum JSON found for ${url.pathname}`);
        }),
    );
    return;
  }

  // 2b. Network-First for root stylesheets (/style.css, /fonts/*.css) so mobile devices always receive
  // fresh CSS crash/layout fixes immediately instead of stale ignoreSearch matches from CORE_ASSETS.
  if (url.pathname === '/style.css' || (url.origin === self.location.origin && url.pathname.endsWith('.css') && !url.pathname.startsWith('/assets/'))) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            if (isHtmlContentType(networkResponse)) {
              return makeRetiredAsset404();
            }
            const responseToCache = networkResponse.clone();
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(async () => {
          const cached =
            (await caches.match(event.request)) ||
            (await caches.match(event.request, { ignoreSearch: true }));
          if (cached) return cached;
          throw new Error(`Offline and no cached stylesheet found for ${url.pathname}`);
        }),
    );
    return;
  }

  // 3. Cache-First for Vite hashed assets (/assets/*):
  // Hashed files are immutable. Check cache first; reject poisoned text/html SPA fallbacks
  // and convert Cloudflare Pages 200 OK text/html fallbacks on retired chunks into uncacheable 404s.
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(event.request).then(async (cachedResponse) => {
        if (cachedResponse) {
          if (expectsNonHtmlAsset(url.pathname) && isHtmlContentType(cachedResponse)) {
            const cache = await caches.open(DYNAMIC_CACHE);
            await cache.delete(event.request);
          } else {
            return cachedResponse;
          }
        }
        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            if (expectsNonHtmlAsset(url.pathname) && isHtmlContentType(networkResponse)) {
              return makeRetiredAsset404();
            }
            if (networkResponse.type === 'basic' || networkResponse.type === 'cors') {
              const responseToCache = networkResponse.clone();
              caches.open(DYNAMIC_CACHE).then((cache) => {
                cache.put(event.request, responseToCache);
              });
            }
          }
          return networkResponse;
        });
      }),
    );
    return;
  }

  // 4. Stale-While-Revalidate for images, fonts, and static assets
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(async (cachedResponse) => {
      if (cachedResponse) {
        if (expectsNonHtmlAsset(url.pathname) && isHtmlContentType(cachedResponse)) {
          const cache = await caches.open(DYNAMIC_CACHE);
          await cache.delete(event.request, { ignoreSearch: true });
        } else {
          fetch(event.request)
            .then((networkResponse) => {
              if (
                networkResponse &&
                networkResponse.status === 200 &&
                !(expectsNonHtmlAsset(url.pathname) && isHtmlContentType(networkResponse)) &&
                (networkResponse.type === 'basic' || networkResponse.type === 'cors')
              ) {
                const responseToCache = networkResponse.clone();
                caches.open(DYNAMIC_CACHE).then((cache) => {
                  cache.put(event.request, responseToCache);
                });
              }
            })
            .catch(() => {
              // Offline: quiet catch since cached response was served
            });
          return cachedResponse;
        }
      }

      // Not in cache: fetch from network and store
      return fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            if (expectsNonHtmlAsset(url.pathname) && isHtmlContentType(networkResponse)) {
              return makeRetiredAsset404();
            }
            if (networkResponse.type === 'basic' || networkResponse.type === 'cors') {
              const responseToCache = networkResponse.clone();
              caches.open(DYNAMIC_CACHE).then((cache) => {
                cache.put(event.request, responseToCache);
              });
            }
          }
          return networkResponse;
        })
        .catch(async (error) => {
          console.warn('[Service Worker] Offline fetch intercepted:', event.request.url);

          const fallback = await caches.match(event.request, { ignoreSearch: true });
          if (fallback && !(expectsNonHtmlAsset(url.pathname) && isHtmlContentType(fallback))) {
            return fallback;
          }

          throw error;
        });
    }),
  );
});
