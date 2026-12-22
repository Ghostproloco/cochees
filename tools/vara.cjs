// VARA DE MEDIR de la 2.0: cuánta CPU cuesta pintar un fotograma de cada pantalla y modo, y cuánto se mueve el inicio.
// Uso: node tools/vara.cjs [calidades=2,1,0] [carpeta del juego]   → tabla + JSON por la salida
const { abrir, limpia } = require('../tests/navegador.cjs');
(async () => {
  const QS = (process.argv[2] || '2,1,0').split(',').map(Number), raiz = process.argv[3] ? require('path').resolve(process.argv[3]) : undefined, out = {};
  for (const q of QS) {
    const o = await abrir({ partida: 'media', dsf: 2, q, congela: true, raiz }), { p, b } = o, bs = await b.newBrowserCDPSession();
    const cpu = async () => (await bs.send('SystemInfo.getProcessInfo')).processInfo.filter(x => x.type === 'renderer').reduce((a, x) => a + x.cpuTime, 0);
    await p.waitForTimeout(1500); await limpia(p);
    await p.evaluate(() => { G.mode = 'home'; const I = () => G.Moto.input; window.PON = {
      portada: () => { G.mode = 'title'; }, inicio: () => { G.mode = 'home'; }, taller: () => { G.mode = 'motoTaller'; }, motos: () => { G.mode = 'motos'; },
      arrancon: () => Motos.start('arr', { rival: 5 }), cuatro: () => Motos.start('banda', { banda: 2 }), caballitos: () => Motos.start('cab', { v: 'dist' }), saltos: () => Motos.start('salto', { circ: 0 }), crono: () => Motos.start('crono', { tr: 0 }), ciudad: () => Motos.startCity() };
      window.UNO = () => { const m = G.mode, sim = m === 'moto' ? G.Moto : null; G.clock += 1 / 60; G.ui = []; if (sim) { const i = I(), me = G.Moto.state.me; i.gas = 1; i.up = me && !me.air && me.wheelie < .5 && G.Moto.state.mode === 'cab' ? 1 : 0; sim.update(1 / 60); sim.draw(); } else (G.screens[G.mode] || G.screens.home)(); G.ctx.getImageData(0, 0, 1, 1); }; });
    await p.evaluate(() => { window.__stop = true; }); await p.waitForTimeout(100);
    const vacio = async n => { await p.evaluate(() => { for (let i = 0; i < 5; i++) G.ctx.getImageData(0, 0, 1, 1); }); const a = await cpu(); await p.evaluate(n => { for (let i = 0; i < n; i++) G.ctx.getImageData(0, 0, 1, 1); }, n); return ((await cpu()) - a) * 1000 / n; };
    const v = await vacio(80), R = {};
    for (const k of await p.evaluate(() => Object.keys(PON))) {
      await p.evaluate(k => PON[k](), k); await p.evaluate(() => { for (let i = 0; i < 6; i++) UNO(); }); await p.waitForTimeout(500);
      const m = await p.evaluate(() => { for (let i = 0; i < 110; i++) UNO(); return G.mode; }).catch(e => 'ERR ' + e.message.slice(0, 80)); const t = [];
      for (let j = 0; j < 3; j++) { const a = await cpu(); await p.evaluate(() => { for (let i = 0; i < 25; i++) UNO(); }).catch(() => {}); t.push(((await cpu()) - a) * 1000 / 25 - v); }
      R[k] = +t.sort((a, b) => a - b)[1].toFixed(1); if (/ERR/.test(m)) R[k] = m;
    }
    out['q' + q] = R; console.log('calidad', q, JSON.stringify(R), o.errores.slice(0, 3)); await o.cerrar();
  }
  console.log(JSON.stringify(out));
})();
