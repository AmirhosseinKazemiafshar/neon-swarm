// ---------- the copy on the phone ----------
// The whole game is kept after the first visit, so it opens without internet, with or without a VPN. build-honey.sh fills in the build number and the files.
// A new build is copied completely first and takes over only then: a broken connection can never leave half a game behind.
const HOME = 'hivestorm ' + new URL(self.registration.scope).pathname, NAME = HOME + ' 1798045707', FILES = ["./", "hivestorm.1798045707.min.js", "style.1798045707.css", "manifest.json", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
// a shaky line: every file gets several tries. The first one may use what the page already fetched; the next ones never do, or they would only meet the same
// broken answer again. The page itself must be the one this copy belongs to
async function keep(c, f, tries) {
  for (let n = 1; ; n++) try {
    const r = await fetch(new Request(f, { cache: f === './' || n > 1 ? 'reload' : 'force-cache' }), self.AbortSignal && AbortSignal.timeout ? { signal: AbortSignal.timeout(15000) } : {});
    if (!r.ok || f === './' && !(await r.clone().text()).includes('1798045707')) throw new Error(f + ' ' + r.status); return await c.put(f, r);
  } catch (err) { if (n >= tries) throw err; await new Promise(go => setTimeout(go, n * 700)); }
}
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(async c => {
  await Promise.all(FILES.slice(0, 3).map(f => keep(c, f, 6))); await Promise.all(FILES.slice(3).map(f => keep(c, f, 3).catch(() => { /* an icon can wait */ }))); await self.skipWaiting();
})));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(n => n.startsWith(HOME + ' ') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(NAME).then(c => c.match(e.request, { ignoreSearch: true })).then(kept => kept || fetch(e.request)));
});
