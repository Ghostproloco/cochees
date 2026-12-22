// Capturas a medida. Uso: node tools/foto.cjs <prefijo> <partida> <ancho>x<alto>@<dsf> <idioma> "nombre|código a ejecutar|ms de espera" …
const { abrir, limpia } = require('../tests/navegador.cjs');
(async () => {
  const [pre, part, tam, lang, ...pasos] = process.argv.slice(2), m = /(\d+)x(\d+)@?([\d.]+)?/.exec(tam);
  const { p, errores, cerrar } = await abrir({ partida: part, w: +m[1], h: +m[2], dsf: +(m[3] || 1), lang, q: 2, query: process.env.QUERY });
  await limpia(p); await p.waitForTimeout(900);
  for (const s of pasos) { const [n, js, ms] = s.split('|'); const r = await p.evaluate(j => { const v = (0, eval)(j); return typeof v === 'string' || typeof v === 'number' ? v : null; }, js).catch(e => 'ERROR ' + e.message); if (r !== null) console.log(n, r); await p.waitForTimeout(+(ms || 900)); if (n !== '-') await p.screenshot({ path: pre + n + '.png' }); }
  if (errores.length) console.log('ERRORES', errores.slice(0, 5)); await cerrar();
})();
