// Cuánto baja el juego al abrirlo (peticiones propias, sin tocar nada durante 8 s). Uso: node tools/peso.cjs [carpeta] [--lista]
const { abrir } = require('../tests/navegador.cjs'), fs = require('fs'), path = require('path');
(async () => {
  const raiz = process.argv[2] && !process.argv[2].startsWith('--') ? path.resolve(process.argv[2]) : path.join(__dirname, '..');
  const { chromium } = require('playwright'), { servir } = require('../tests/navegador.cjs'), srv = await servir(raiz);
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined }), ctx = await b.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block' }), p = await ctx.newPage(), v = {};
  p.on('request', r => { const u = new URL(r.url()); if (u.host.startsWith('127.')) { const f = decodeURIComponent(u.pathname) === '/' ? '/index.html' : decodeURIComponent(u.pathname); if (!v[f] && fs.existsSync(raiz + f)) v[f] = fs.statSync(raiz + f).size; } });
  await p.route(u => !/^127\.0\.0\.1/.test(new URL(u).host), r => r.abort());
  await p.addInitScript(() => { localStorage.setItem('rr.guest', '1'); sessionStorage.setItem('rr.studio', '1'); });
  await p.goto(srv.url, { waitUntil: 'load' }); await p.waitForTimeout(8000);
  const t = Object.values(v).reduce((a, x) => a + x, 0), g = {}; for (const f in v) { const k = path.dirname(f); g[k] = (g[k] || 0) + v[f]; }
  console.log('TOTAL', Math.round(t / 1024), 'KB en', Object.keys(v).length, 'archivos'); for (const k of Object.keys(g).sort((a, b) => g[b] - g[a])) console.log(' ', k, Math.round(g[k] / 1024), 'KB');
  if (process.argv.includes('--lista')) for (const f of Object.keys(v).sort((a, b) => v[b] - v[a]).slice(0, 90)) console.log(Math.round(v[f] / 1024), f);
  await b.close(); srv.cerrar();
})();
