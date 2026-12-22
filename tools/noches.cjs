// Simula noches enteras de LA NOCHE dentro del juego: node tools/noches.cjs desde hasta piloto [modo] [regalo,regalo|-] → una línea JSON por noche.
// regalo = un apaño puesto desde la salida (para comparar cuánto vale cada uno). NN='{"calle":6}' prueba otros números. Pilotos: torpe, bueno, experto (tests/pilotos-noche.js)
const path = require('node:path'), { abrir, limpia } = require('../tests/navegador.cjs'), [,, a = 1, b = 11, pil = 'bueno', modo = 'libre', reg = '-'] = process.argv;
(async () => {
  const { p, errores, cerrar } = await abrir({ partida: 'media', w: 640, h: 360, q: 0 }); await limpia(p); await p.addScriptTag({ path: path.join(__dirname, '../tests/pilotos-noche.js') }); if (process.env.NN) await p.evaluate(o => Object.assign(G.Noche.N, JSON.parse(o)), process.env.NN);
  for (const g of reg.split(',')) for (let s = +a; s < +b; s++) console.log(JSON.stringify(Object.assign({ s, pil, g }, await p.evaluate(([pil, s, modo, g]) => NOCHE({ piloto: pil, sem: s * 13 + 1, modo, moto: G.Noche.hoyMoto(s), regalo: g === '-' ? null : g }), [pil, s, modo, g]))));
  if (errores.length) { console.log(JSON.stringify({ err: errores.slice(0, 5) })); process.exitCode = 1; } await cerrar();
})();
