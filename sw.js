/* sw.js – macht die App offline nutzbar.
   Mit Internet wird immer die neueste Fassung geladen, ohne Internet die gespeicherte. */
const LAGER = 'pfotenzeit-2';
const DATEIEN = ['./', 'index.html', 'style.css', 'schrift.woff2', 'kern.js', 'eingabe.js', 'figuren.js', 'spiele-liste.js', 'werkzeug.js', 'spiel-maus.js', 'spiel-feder.js', 'spiele-boden.js', 'spiele-luft-wasser.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('pfotenzeit-') && n !== LAGER).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const lager = await caches.open(LAGER), alt = await lager.match(e.request, { ignoreSearch: true });
    const neu = fetch(e.request, { cache: 'no-cache' }).then(a => { if (a.ok) lager.put(e.request, a.clone()); return a; });
    if (!alt) return neu;
    neu.catch(() => { });
    return Promise.race([neu.catch(() => alt), new Promise(r => setTimeout(r, 1500, alt))]);   // langsames Netz bremst nicht
  })());
});
