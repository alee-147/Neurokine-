// NeuroKine service worker: funciona sin conexión. Sube VERSION al publicar cambios.
const VERSION = 'neurokine-v1.20.0';
const FILES = ['./', './index.html', './app.js', './data-tests.js', './data-ex.js', './data-pat.js', './data-proto.js', './data-proto2.js', './data-neuro.js', './data-gloss.js', './data-fisio.js', './data-farm.js', './data-derm.js', './data-pict.js', './data-casa.js', './data-edu.js', './data-rut.js', './plan-core.js', './casa.js', './cen.js', './lib/qrcode.js', './lib/jspdf.umd.min.js', './lib/inflate.js', './tools.js', './clin.js', './report.js', './study.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-512-maskable.png', './apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k.startsWith('neurokine-')).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
