const CACHE_NAME = "drsr-site-assets-v1";
const CACHEABLE_ASSETS = new Set(
  [
    "assets/styles.min.css",
    "assets/script.js",
    "assets/fonts/Manrope-latin.woff2",
    "assets/fonts/Manrope-latin-ext.woff2"
  ].map(path => new URL(path, self.registration.scope).href)
);

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(names => Promise.all(
        names
          .filter(name => name.startsWith("drsr-site-assets-") && name !== CACHE_NAME)
          .map(name => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET" || !CACHEABLE_ASSETS.has(request.url)) return;

  const update = caches.open(CACHE_NAME).then(async cache => {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      await cache.put(request, response.clone());
    }
    return response;
  });

  event.waitUntil(update.catch(error => {
    console.warn("Could not refresh a cached static asset.", error);
  }));
  event.respondWith(
    caches.open(CACHE_NAME)
      .then(cache => cache.match(request))
      .then(cached => cached || update)
  );
});
