/* Service worker : met l'application en cache pour qu'elle fonctionne sans internet. */
const CACHE = "pbl2-e1250-v41";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png",
  "./icon-maskable-512.png", "./apple-touch-icon.png", "./favicon-32.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
/* Cache d'abord : l'application s'ouvre tout de suite (même hors ligne).
   En arrière-plan, la nouvelle version est téléchargée et sera utilisée à l'ouverture suivante. */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const net = fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => null);
  e.waitUntil(net);
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(m => m || net.then(r => r || caches.match("./index.html"))));
});
