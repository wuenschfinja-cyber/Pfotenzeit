/* sw.js – macht die App offline nutzbar.
   Eine neue Fassung wird immer vollständig geladen und erst dann benutzt, nie gemischt.
   Bei jeder Änderung an der App die Nummer erhöhen (gleich wie PZ.VERSION in kern.js). */
const NUMMER = 4, LAGER = 'pfotenzeit-' + NUMMER;
const DATEIEN = ['./', 'index.html', 'style.css', 'schrift.woff2', 'kern.js', 'eingabe.js', 'figuren.js', 'spiele-liste.js', 'werkzeug.js', 'spiel-maus.js', 'spiel-feder.js', 'spiele-boden.js', 'spiele-luft-wasser.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const lager = await caches.open(LAGER);
  await Promise.all(DATEIEN.map(async d => { const a = await fetch(d + '?v=' + NUMMER, { cache: 'reload' }); if (!a.ok) throw new Error(d); await lager.put(d, a); }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('pfotenzeit-') && n !== LAGER).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(LAGER).then(l => l.match(e.request, { ignoreSearch: true })).then(a => a || fetch(e.request)));
});
