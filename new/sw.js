// ---------- the copy on the phone ----------
// The whole game is kept after the first visit, so it opens without internet, with or without a VPN. build-honey.sh fills in the build number and the files.
// A new build is copied completely first and takes over only then: a broken connection can never leave half a game behind.
const HOME = 'hivestorm ' + new URL(self.registration.scope).pathname, NAME = HOME + ' 1798024231', FILES = ["./", "hivestorm.1798024231.min.js", "style.1798024231.css", "manifest.json", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(n => n.startsWith(HOME + ' ') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(NAME).then(c => c.match(e.request, { ignoreSearch: true })).then(kept => kept || fetch(e.request)));
});
