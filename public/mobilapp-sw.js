const CACHE = "premium-mobilapp-static-v3";
const STATIC_ASSETS = ["/mobilapp.webmanifest", "/mobilapp-icon-192.png", "/mobilapp-icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(STATIC_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith("premium-mobilapp-") && key !== CACHE).map((key) => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  // Never cache navigation, API responses, authenticated admin or student content.
  if (event.request.method !== "GET" || url.origin !== self.location.origin ||
      url.search || !STATIC_ASSETS.includes(url.pathname)) return;
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(event.request, response.clone());
      return response;
    } catch (error) {
      return (await cache.match(event.request)) || Response.error();
    }
  }));
});
