// Pages always come from the network first, so a new version shows at once. The saved copy is only for when there is no internet.
// scripts/finish.mjs fills in VERSION and SHELL after each build.
const VERSION = 'b74d49e7d5', SHELL = ["./","manifest.webmanifest","assets/client-B5Pk9uHd.js","assets/index-DBXwHk9J.js","assets/style-DnphDiXd.css"];
const APP = 'hegbe-app-' + VERSION, FILES = 'hegbe-files';
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
// Only the shop's own old copies are cleared: the sample-order site and others on the same address keep theirs.
const tidy = () => caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('hegbe-') && !n.startsWith('hegbe-preview-') && n !== APP && n !== FILES).map(n => caches.delete(n))));
self.addEventListener('activate', e => e.waitUntil(tidy().then(() => self.clients.claim())));
const saved = (name, key) => caches.open(name).then(c => c.match(key));
const keep = (name, key, r) => { if (r.ok) { const c = r.clone(); caches.open(name).then(x => x.put(key, c)); } return r; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // Only the site's own files. Prices, orders and customers' photos come from the database's address and are never saved here.
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') { e.waitUntil(tidy()); e.respondWith(fetch(u.origin + u.pathname, { cache: 'no-cache' }) /* without what was shared into it, which only the page needs */.then(r => keep(APP, './', r)).catch(() => saved(APP, './'))); return; }
  // Icons and fonts have a new name whenever they change, so a saved one is always right.
  if (/\.(webp|png|woff2)$/.test(u.pathname)) { e.respondWith(saved(FILES, e.request).then(hit => hit || fetch(e.request).then(r => keep(FILES, e.request, r)))); return; }
  e.respondWith(saved(APP, e.request).then(hit => hit || fetch(e.request)));
});
