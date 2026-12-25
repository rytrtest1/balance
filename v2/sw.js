// hors ligne après la première ouverture. Ne touche jamais au cache de l'ancienne version.
const CACHE = "balance2-1";
const CORE = ["./", "./app.js", "./plex.woff2", "./manifest.json", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(CORE.map((u) => c.add(u)))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("balance2-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const data = e.notification.data || {};
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((l) => {
    for (const c of l) { c.postMessage({ type: "tlx-notification-click", data }); if ("focus" in c) return c.focus(); }
    return self.clients.openWindow(data.type === "parfum" ? "./?notif=parfum" : "./");
  }));
});
// le réseau d'abord (une mise à jour arrive tout de suite), le téléphone sinon
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((k) => k.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((h) => h || caches.match("./"))));
});
