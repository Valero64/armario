// Service worker: permite instalar la aplicación y usarla sin conexión.
// Solo intercepta archivos propios; GitHub y la descarga de modelos van directos a la red.
const CACHE = 'armario-app-f16d87e4ced5';
const MODELS = 'armario-modelos-v1';
const FILES = ["./","./LICENCIAS.txt","./bricolage-grotesque-extra-wght-normal-DEFwL0lm.woff2","./bricolage-grotesque-latin-ext-wght-normal-fWpxrYwH.woff2","./bricolage-grotesque-latin-wght-normal-C2m4YLzX.woff2","./icon-menta-192.png","./icon-menta-512.png","./icon-menta-maskable-512.png","./icon-menta.svg","./index-BK5B63oN.css","./index-CM1_M7WN.js","./index.html","./instrument-sans-extra-wght-normal-tfZwbwdb.woff2","./instrument-sans-latin-ext-wght-normal-8NMZjYNS.woff2","./instrument-sans-latin-wght-normal-C3if3YWj.woff2","./manifest.webmanifest","./ort-wasm-simd-threaded.mjs","./ort-wasm-simd-threaded.wasm","./u2netp.onnx","./vision.worker-BixLvUpw.js"];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('armario-app-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'activate') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') {
      return (await cache.match('./index.html')) || fetch(request);
    }
    const hit = (await cache.match(request, { ignoreSearch: true }))
      || (await (await caches.open(MODELS)).match(request));
    return hit || fetch(request);
  })());
});
