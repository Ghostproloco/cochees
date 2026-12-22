// Ayudante de las pruebas de la 2.0: servidor local + Chromium + partida puesta. No es una prueba (no acaba en .test.cjs).
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const partida = n => JSON.parse(fs.readFileSync(path.join(__dirname, 'partidas', n + '.json'), 'utf8'));
function servir(raiz) {
  return new Promise(ok => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(raiz || RAIZ, u === '/' ? 'index.html' : u);
    if (!f.startsWith(raiz || RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', TIPOS[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); }); s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, cerrar: () => { s.closeAllConnections(); s.close(); } })); });
}
// o: { partida, w, h, dsf, q (calidad 0-2), lang, raiz, congela (el juego no pinta solo), invitado, movil }
async function abrir(o = {}) {
  const srv = await servir(o.raiz), b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined) });
  const ctx = await b.newContext({ viewport: { width: o.w || 844, height: o.h || 390 }, deviceScaleFactor: o.dsf || 1, hasTouch: !!o.movil, serviceWorkers: 'block' }), p = await ctx.newPage(), errores = [];
  p.on('pageerror', e => errores.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) errores.push('CON ' + m.text().slice(0, 400)); });
  await p.route(u => !/^127\.0\.0\.1/.test(new URL(u).host), r => r.abort());
  await p.addInitScript(a => { try { if (!sessionStorage.__p) { sessionStorage.__p = 1; localStorage.clear(); localStorage.setItem('rr.lang', a.lang); if (a.invitado !== false) localStorage.setItem('rr.guest', '1'); if (a.q !== undefined) localStorage.setItem('rr.qfix', String(a.q)); if (a.save) localStorage.setItem('rr.save', JSON.stringify(a.save)); sessionStorage.setItem('rr.studio', '1'); } } catch (e) {}
    if (a.congela) { const R = window.requestAnimationFrame.bind(window); window.__stop = false; window.requestAnimationFrame = f => R(function g(t) { if (!window.__stop) f(t); else R(g); }); } }, { lang: o.lang || 'es', q: o.q, save: o.partida ? partida(o.partida) : null, invitado: o.invitado, congela: o.congela });
  await p.goto(srv.url + (o.query || ''), { waitUntil: 'load' });
  if (o.invitado !== false) await p.waitForFunction(() => window.G && G.save && window.Motos && G.Moto && window.AccountCloud && !AccountCloud.blocked, null, { timeout: 30000 }).catch(() => errores.push('no arranca'));
  return { b, p, srv, errores, cerrar: async () => { await b.close(); srv.cerrar(); } };
}
// quita avisos del primer día para poder mirar una pantalla
const limpia = p => p.evaluate(() => { if (G.save.daily) G.save.daily.pend = null; if (G.ScreenUI) G.ScreenUI.dailyDone = true; G.save.guia = Object.assign({ got: {} }, G.save.guia, { intro: 1 }); G.toast = () => {}; Save.write = () => {}; });
module.exports = { abrir, servir, partida, limpia, RAIZ };
