const SHELL_CACHE = "dhia-ales-music-v3";
const SHELL_ASSETS = ["/", "/static/style.css", "/static/app.js", "/manifest.json"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(cache => cache.addAll(SHELL_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => (k.startsWith("metrolist-shell-") || k.startsWith("dhia-ales-music-")) && k !== SHELL_CACHE)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET") return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/oauth/")) return;

  event.respondWith(
    fetch(event.request)
      .then(res => {
        if (res.ok && SHELL_ASSETS.includes(url.pathname)) {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then(c => c.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
