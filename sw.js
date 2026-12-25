// The public preview's service worker. Everything comes from the network first, so an update shows at once. The saved copy is only for when there is no internet.
// Another site on the same address may clear this copy at any time: nothing breaks, and the next visit fills it again.
// scripts/public-preview.sh fills in VERSION and SHELL.
const VERSION = '86626d49d8', SHELL = ["./", "manifest.webmanifest", "assets/app.js?v=8b5a85245f", "assets/style.css?v=c8ec5d6027"];
const NAME = 'hegbe-preview-' + VERSION;
const open = () => caches.open(NAME);
self.addEventListener('install', e => e.waitUntil(open().then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'no-cache' })))).catch(() => {}).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('hegbe-preview-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), page = e.request.mode === 'navigate';
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.startsWith(new URL('shop/', registration.scope).pathname)) return; // the real shop lives in a folder of this address, and looks after itself
  // A page is asked for without what was shared into it, which only the page itself needs.
  const key = page ? './' : e.request, ask = page ? fetch(u.origin + u.pathname, { cache: 'no-cache' }) : fetch(e.request);
  e.respondWith(ask.then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(open().then(x => x.put(key, c)).catch(() => {})); } return r; })
    .catch(async err => { const c = await open(), hit = await c.match(key) || await c.match(key, { ignoreSearch: true }); if (hit) return hit; throw err; }));
});
