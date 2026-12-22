// v2.0 · PICAR A UN COLEGA, el código: mete tu carrera (posiciones a 7,5 por segundo), tu moto y tu apodo en un enlace corto, y lo lee.
// '1' + base64url(bits + CRC32) + 'z'. Todo o nada: un enlace cortado o tocado no abre. No da dinero ni récords, así que no hace falta más.
(function (root) {
  'use strict';
  const HZ = 7.5, TIPOS = ['arr', 'crono', 'cab'], TIEMPOS = ['seco', 'calor', 'frio', 'lluvia'], UPN = ['escape', 'carbu', 'vari', 'susp', 'gomas', 'cilindro', 'encendido', 'aero'], MAXL = 1600, META8 = 201.168;
  // estilo: [clave, clase]. c = color, h = valor de una lista (huella de 16 bits), n = número 0..127, z = premio del ropero. El orden NO se cambia nunca: solo se añade al final
  const CAMPOS = [['c1', 'c'], ['c2', 'c'], ['casco', 'c'], ['cascoR', 'c'], ['llanta', 'c'], ['vcol', 'c'], ['vcol2', 'c'], ['chq', 'c'], ['pan', 'c'], ['neon', 'c'], ['humo', 'c'], ['rglow', 'c'], ['vinilo', 'h'], ['fin', 'h'], ['pg', 'h'], ['cd', 'h'], ['vis', 'h'], ['acc', 'h'], ['placa', 'h'], ['letras', 'h'], ['masc', 'h'], ['pais', 'h'],
    ['num', 'n'], ['spon', 'n'], ['rueda', 'n'], ['esc', 'n'], ['pgs', 'n'], ['humo', 'z'], ['cd', 'z'], ['chupa', 'z'], ['fin', 'z'], ['lla', 'z'], ['luz', 'z']];
  const huella = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return (h ^ (h >>> 16)) & 0xffff; };
  const CT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc = (v, B) => { let c = 0xffffffff; for (const b of [v, ...B]) c = CT[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const b64 = B => { let s = ''; for (const b of B) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  class Mal extends Error {}
  const mal = m => { throw new Mal(m); };
  function Pon() { const B = []; let a = 0, n = 0; const w = { bit(b) { a = a << 1 | b; if (++n === 8) { B.push(a); a = n = 0; } }, n(v, k) { v = Math.max(0, Math.min(2 ** k - 1, Math.round(v) || 0)); for (let i = k - 1; i >= 0; i--) w.bit(Math.floor(v / 2 ** i) & 1); }, fin() { while (n) w.bit(0); return B; } }; return w; }
  function Lee(B) { let p = 0; const T = B.length * 8, r = { bit() { if (p >= T) mal('corto'); const b = B[p >> 3] >> (7 - (p & 7)) & 1; p++; return b; }, n(k) { let v = 0; for (let i = 0; i < k; i++) v = v * 2 + r.bit(); return v; }, resto: () => T - p }; return r; }
  // números pequeños con signo, en Rice: k elegido para que ocupe lo mínimo
  const zz = v => v >= 0 ? v * 2 : -v * 2 - 1, dz = u => u & 1 ? -(u + 1) / 2 : u / 2, coste = (u, k) => (u >> k) < 12 ? (u >> k) + 1 + k : 30;
  function serie(w, L) { const U = L.map(zz); let k = 0, best = Infinity; for (let q = 0; q < 8; q++) { const c = U.reduce((a, u) => a + coste(u, q), 0); if (c < best) { best = c; k = q; } } w.n(k, 3); for (const u of U) { const q = u >> k; if (q < 12) { for (let i = 0; i < q; i++) w.bit(1); w.bit(0); w.n(u & (1 << k) - 1, k); } else { for (let i = 0; i < 12; i++) w.bit(1); w.n(u, 18); } } }
  function leeSerie(r, n) { const k = r.n(3), L = []; for (let i = 0; i < n; i++) { let q = 0; while (q < 12 && r.bit()) q++; L.push(dz(q === 12 ? r.n(18) : q * (1 << k) + r.n(k))); } return L; }
  const dif1 = L => L.map((v, i) => i ? v - L[i - 1] : v), dif2 = L => dif1(dif1(L)), suma = L => { let a = 0; return L.map(v => a += v); };
  function pid() { const B = new Uint8Array(6); (root.crypto || globalThis.crypto).getRandomValues(B); return [...B].map(b => b.toString(16).padStart(2, '0')).join(''); }

  // P: { tipo, tr, wx, des, pid, moto, col, up, ch, dmg, hab: [3], name, st, react, ms | cm, x: [m], y: [m], a: [rad], cae: [[i, n]] }
  function codifica(P) {
    const w = Pon(), arr = P.tipo === 'arr', cr = P.tipo === 'crono'; w.n(TIPOS.indexOf(P.tipo), 2); w.n(P.tr | 0, 2); w.n(Math.max(0, TIEMPOS.indexOf(P.wx)), 2); w.n((P.des | 0) + 1, 2); for (let i = 0; i < 12; i += 2) w.n(parseInt(P.pid.slice(i, i + 2), 16), 8);
    w.n(huella(P.moto), 16); w.n(P.col | 0, 3); for (const k of UPN) w.n((P.up || {})[k] | 0, 2); w.n(P.ch ? (P.ch - 60) / 2 + 1 : 0, 5); w.n(P.dmg || 0, 7); for (let i = 0; i < 3; i++) w.n((P.hab || [])[i] | 0, 3);
    let nm = []; for (const l of [...(P.name || '')].slice(0, 16)) { const b = [...new TextEncoder().encode(l)]; if (nm.length + b.length > 24) break; nm = nm.concat(b); } w.n(nm.length, 5); for (const b of nm) w.n(b, 8);
    const st = P.st || {}, S = []; CAMPOS.forEach(([k, t], i) => { const v = t === 'z' ? (st.z || {})[k] : st[k]; if (v === undefined || v === null || v === '') return; if (k === 'vinilo' && v === 'texto') return; if (t === 'c' && !/^#[0-9a-f]{6}$/i.test(v)) return; if (t === 'n' && !(+v > 0 || k === 'num')) return; S.push([i, t, v]); });
    w.n(S.length, 6); for (const [i, t, v] of S) { w.n(i, 6); if (t === 'c') w.n(parseInt(v.slice(1), 16), 24); else if (t === 'n') w.n(v, 7); else w.n(huella(String(v)), 16); }
    if (arr) { w.n(P.react * 1000, 11); w.n(P.ms, 16); } else if (cr) w.n(P.ms, 18); else w.n(P.cm, 20);
    const n = P.x.length; w.n(n, 10); serie(w, dif2(P.x.map(v => Math.round(v * 20)))); if (cr) serie(w, dif1(P.y.map(v => Math.round(v * 20)))); serie(w, dif1(P.a.map(v => Math.round(v * 20))));
    if (cr) { const c = (P.cae || []).slice(0, 31); w.n(c.length, 5); for (const [i, k] of c) { w.n(i, 10); w.n(k, 7); } }
    const B = w.fin(), c = crc(49, B); B.push(c >>> 24, c >>> 16 & 255, c >>> 8 & 255, c & 255); return '1' + b64(B) + 'z';
  }
  // R: las listas del juego (reglas()): { moto(h), maxCol(id), maxUp, estilo(clave, h), ropero(clave, h), limpia(o), meta(tr), apodo(t) }
  function lee(s, R) {
    if (typeof s !== 'string' || s.length > MAXL + 2 || !/^\d[\w-]{40,}z$/.test(s)) mal('corto'); if (s[0] !== '1') { const e = new Mal('nuevo'); e.nuevo = true; throw e; }
    let T; try { T = un64(s.slice(1, -1)); } catch (e) { mal('letras'); } const B = T.subarray(0, T.length - 4), q = T.subarray(T.length - 4); if (crc(49, B) !== ((q[0] << 24 | q[1] << 16 | q[2] << 8 | q[3]) >>> 0)) mal('crc');
    const r = Lee(B), P = { tipo: TIPOS[r.n(2)] || mal('tipo') }; P.tr = r.n(2); P.wx = TIEMPOS[r.n(2)]; P.des = r.n(2) - 1; if (P.des > 1 || P.tr > 2) mal('des'); P.pid = ''; for (let i = 0; i < 6; i++) P.pid += r.n(8).toString(16).padStart(2, '0');
    P.moto = R.moto(r.n(16)) || mal('moto'); P.col = Math.min(r.n(3), R.maxCol(P.moto)); P.up = {}; for (const k of UPN) { const v = r.n(2); if (v) P.up[k] = Math.min(v, R.maxUp(k)); } const ch = r.n(5); if (ch > 16) mal('chicle'); if (ch) P.ch = 58 + ch * 2; P.dmg = Math.min(100, r.n(7)); P.hab = [r.n(3), r.n(3), r.n(3)]; if (P.hab.some(v => v > 5)) mal('hab');
    const nl = r.n(5), nb = []; if (nl > 24) mal('apodo'); for (let i = 0; i < nl; i++) nb.push(r.n(8)); P.name = R.apodo(new TextDecoder().decode(new Uint8Array(nb)));
    const st = {}, z = {}, ns = r.n(6); for (let i = 0; i < ns; i++) { const f = CAMPOS[r.n(6)]; if (!f) mal('estilo'); const [k, t] = f; if (t === 'c') st[k] = '#' + r.n(24).toString(16).padStart(6, '0'); else if (t === 'n') st[k] = r.n(7); else { const h = r.n(16), v = t === 'z' ? R.ropero(k, h) : R.estilo(k, h); if (v !== undefined) (t === 'z' ? z : st)[k] = v; } } P.st = R.limpia(st); delete P.st.txt; if (Object.keys(z).length) P.st.z = z;
    const arr = P.tipo === 'arr', cr = P.tipo === 'crono'; if (arr) { P.react = r.n(11) / 1000; P.ms = r.n(16); if (P.ms < 5000 || P.ms > 60000 || P.react * 1000 > P.ms) mal('marca'); } else if (cr) { P.ms = r.n(18); if (P.ms < 5000 || P.ms > 130000) mal('marca'); } else { P.cm = r.n(20); if (P.cm < 100 || P.cm > 500000) mal('marca'); }
    const n = r.n(10); if (n < 3 || n > (cr ? 1000 : 460)) mal('n'); if (!arr && !cr) P.ms = Math.round((n - 1) / HZ * 1000); else if (Math.abs((n - 1) - P.ms / 1000 * HZ) > 2) mal('n');
    P.x = suma(suma(leeSerie(r, n))).map(v => v / 20); P.y = cr ? suma(leeSerie(r, n)).map(v => v / 20) : null; P.a = suma(leeSerie(r, n)).map(v => v / 20);
    if (cr) { P.cae = []; const c = r.n(5); for (let i = 0; i < c; i++) P.cae.push([r.n(10), r.n(7)]); } if (r.resto() > 7) mal('sobra');
    const cayo = i => (P.cae || []).some(c => i >= c[0] && i < c[0] + c[1]); // al volver de una caída sales en el punto de control: ese salto atrás vale
    for (let i = 0; i < n; i++) { const d = i ? P.x[i] - P.x[i - 1] : 0; if (!(Math.abs(P.x[i]) < 9000) || d > 70 / HZ || d < -70 / HZ && !(d > -400 && cayo(i - 1)) || (!cr && d < -0.11) || Math.abs(P.a[i]) > 40 || cr && !(P.y[i] > -6 && P.y[i] < 40)) mal('recorrido'); }
    if (arr && P.x[n - 1] < META8 - 0.1 || cr && P.x[n - 1] < R.meta(P.tr) - 3) mal('meta'); return P;
  }
  // dónde estaba a los t segundos: { x, y, a, vx, fin, cae }
  function en(P, t) {
    const f = Math.max(0, t) * HZ, n = P.x.length, i = Math.min(n - 2, Math.floor(f)), k = Math.min(1, f - i), v = (P.x[i + 1] - P.x[i]) * HZ, mas = Math.max(0, f - (n - 1)) / HZ;
    if (P.x[i + 1] - P.x[i] < -70 / HZ) { const j = k < 0.5 ? i : i + 1; return { x: P.x[j], y: P.y ? P.y[j] : 0, a: P.a[j], vx: 0, fin: false, cae: j === i }; } // reaparece: sin deslizarse hacia atrás
    return { x: P.x[i] + (P.x[i + 1] - P.x[i]) * k + (P.tipo === 'arr' ? mas * v : 0), y: P.y ? P.y[i] + (P.y[i + 1] - P.y[i]) * k : 0, a: P.a[i] + (P.a[i + 1] - P.a[i]) * k, vx: v, fin: f >= n - 1, cae: !!(P.cae || []).find(c => i >= c[0] && i < c[0] + c[1]) };
  }
  const API = { HZ, UPN, CAMPOS, TIPOS, TIEMPOS, MAXL, huella, codifica, lee, en, pid, crc };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; if (root.G || root.document) (root.G = root.G || {}).PiqueCod = API;
})(typeof window !== 'undefined' ? window : globalThis);
