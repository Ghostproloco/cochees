// v2.0: pinta los iconos (web, iPhone y Android) con el mismo dibujo del juego: una moto a una rueda sobre la zona azul.
// Uso: node tools/iconos.cjs [versión 1-3] [carpeta de prueba]   (sin carpeta: escribe icons/ y mobile/branding/)
const { abrir, limpia } = require('../tests/navegador.cjs'), fs = require('fs'), path = require('path');
(async () => {
  const V = +(process.argv[2] || 1), OUT = process.argv[3], R = path.join(__dirname, '..'), { p, cerrar } = await abrir({ partida: 'nueva', w: 844, h: 390, dsf: 1, lang: 'es', q: 2 }); await limpia(p); await p.waitForTimeout(1500);
  const pinta = (px, zoom) => p.evaluate(async ([px, zoom, V]) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const c = cv.getContext('2d'), k = 1024 / 512; c.scale(k, k); const INK = '#05070b';
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#3d8bff'); g.addColorStop(1, '#1546c4'); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    c.save(); c.translate(256, 300); c.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-62, -520); c.lineTo(62, -520); c.fill(); } c.restore();
    c.fillStyle = 'rgba(8,20,80,.35)'; for (let y = 300; y < 520; y += 13) for (let x = (y / 13 | 0) % 2 * 6.5; x < 520; x += 13) { c.beginPath(); c.arc(x, y, 5.2 * (y - 290) / 220, 0, 7); c.fill(); }
    c.translate(256, 256); c.scale(zoom, zoom); c.translate(-256, -256);
    c.save(); c.lineJoin = 'round'; c.beginPath(); c.moveTo(92, 404); c.lineTo(420, 404); c.lineTo(474, 472); c.lineTo(38, 472); c.closePath(); c.fillStyle = '#10235e'; c.fill(); c.lineWidth = 30; c.strokeStyle = INK; c.stroke(); c.lineWidth = 15; c.strokeStyle = '#ffffff'; c.stroke(); c.restore();
    const bike = ['', 'aerox', 'sendasm', 'gpr'][V], im = Motos.MOTOS[bike].imgs[0], mt = MOTOMETA[im], s = 0.90, st = { c1: '#ffd21f', c2: '#16161a', casco: '#ffd21f', cascoR: '#16161a', chq: '#ffffff', chqR: '#2b78ff', pan: '#24304f', cd: 'rayo', llanta: '#ffffff' };
    const b = document.createElement('canvas'); b.width = b.height = 1024; const x = b.getContext('2d'); x.scale(k, k); x.translate(256, 256); x.scale(zoom, zoom); x.translate(-256, -256);
    for (let i = 0; i < 12; i++) { x.clearRect(-200, -200, 1000, 1000); G.Moto.drawBike(x, im, [0, 208, 208, 208][V], 436, 0.70, s, { st, pose: 3, esc: 3, noPlate: 1 }); await new Promise(r => setTimeout(r, 120)); }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const sil = (col, r) => { const q = document.createElement('canvas'); q.width = q.height = 1024; const y = q.getContext('2d'); y.drawImage(b, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = col; y.fillRect(0, 0, 1024, 1024); for (let a = 0; a < 6.28; a += 0.2) c.drawImage(q, Math.cos(a) * r, Math.sin(a) * r); };
    sil(INK, 22 * zoom); sil('#ffffff', 15 * zoom); c.drawImage(b, 0, 0); c.restore();
    const o = document.createElement('canvas'); o.width = o.height = px; const y = o.getContext('2d'); y.imageSmoothingQuality = 'high'; let src = cv; for (let n = 512; n > px * 1.5; n /= 2) { const h = document.createElement('canvas'); h.width = h.height = n; const z = h.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(src, 0, 0, n, n); src = h; } y.drawImage(src, 0, 0, px, px); return o.toDataURL('image/png').split(',')[1];
  }, [px, zoom, V]);
  const L = OUT ? [[path.join(OUT, 'icono' + V + '.png'), 512, 1]] : [['icons/icon-512.png', 512, 1], ['icons/icon-192.png', 192, 1], ['icons/apple-touch-icon.png', 180, 1], ['icons/icon-maskable.png', 512, 0.78], ['mobile/branding/foreground.png', 432, 0.62], ['mobile/branding/legacy-mdpi.png', 48, 1], ['mobile/branding/legacy-hdpi.png', 72, 1], ['mobile/branding/legacy-xhdpi.png', 96, 1], ['mobile/branding/legacy-xxhdpi.png', 144, 1], ['mobile/branding/legacy-xxxhdpi.png', 192, 1]].map(a => [path.join(R, a[0]), a[1], a[2]]);
  for (const [f, px, z] of L) fs.writeFileSync(f, Buffer.from(await pinta(px, z), 'base64'));
  await cerrar();
})();
