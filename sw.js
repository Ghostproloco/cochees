// Zona Azul (antes Redline Rush) · service worker (app instalable)
// Red primero, preguntando siempre si hay versión nueva (cache: 'no-cache'): el iPhone nunca mezcla archivos viejos y nuevos.
// Sin red, juega con la última copia guardada.
const CACHE = 'redline';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => {
    if (res.ok && res.status === 200) { const c = res.clone(); caches.open(CACHE).then(ca => ca.put(r, c)); }
    return res;
  }).catch(() => caches.match(r).then(m => m || caches.match(r, { ignoreSearch: true }))));
});
// v2.0: en la primera visita la página manda la lista de lo que ha cargado, para poder abrir sin conexión desde el primer día.
self.addEventListener('message', e => {
  const L = e.data && Array.isArray(e.data.guarda) ? [...new Set(e.data.guarda)].filter(u => { try { return new URL(u).origin === location.origin; } catch (x) { return false; } }).slice(0, 400) : [];
  if (!L.length) return;
  e.waitUntil(caches.open(CACHE).then(async c => { for (const u of L) { try { if (await c.match(u)) continue; const r = await fetch(u); if (r.ok && r.status === 200) await c.put(u, r); } catch (x) { /* otra vez será */ } } }));
});
