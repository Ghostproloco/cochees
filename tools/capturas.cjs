// Capturas de varias pantallas de golpe. Uso: node tools/capturas.cjs <prefijo> <partida> <ancho>x<alto>@<dsf> pantalla[,pantalla…] [idioma] [carpeta]
// pantalla = nombre de G.screens · arr[:rival] · banda · cab · salto:n · crono:n · city[:calle] (con «*s» corre s segundos con el gas)
const { abrir, limpia } = require('../tests/navegador.cjs');
(async () => {
  const [pre, part, tam, lista, lang, raiz] = process.argv.slice(2), m = /(\d+)x(\d+)@?([\d.]+)?/.exec(tam);
  const { p, errores, cerrar } = await abrir({ partida: part, w: +m[1], h: +m[2], dsf: +(m[3] || 1), lang, q: 2, raiz: raiz && require('path').resolve(raiz) });
  await limpia(p); await p.waitForTimeout(1200);
  for (const q of lista.split(',')) {
    const [a, s] = q.split('*'), [k, n] = a.split(':');
    await p.evaluate(([k, n]) => { G.Moto.quit && 0; if (['arr', 'banda', 'cab', 'salto', 'crono'].includes(k)) Motos.start(k, { arr: { rival: +n || 0 }, banda: { banda: +n || 0 }, cab: { v: n || 'dist' }, salto: { circ: +n || 0 }, crono: { tr: +n || 0 } }[k]); else if (k === 'city') Motos.startCity(n ? { e: n, dir: 1, x: 30 } : undefined); else G.mode = k; }, [k, n]);
    if (s) { await p.keyboard.down('ArrowRight'); await p.waitForTimeout(+s * 1000); } else await p.waitForTimeout(1100);
    await p.screenshot({ path: `${pre}${a.replace(':', '')}.png` }); if (s) await p.keyboard.up('ArrowRight');
  }
  if (errores.length) console.log('ERRORES', [...new Set(errores)].slice(0, 6)); await cerrar();
})();
