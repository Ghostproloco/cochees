// v0.87: IDIOMAS. El juego está escrito en español (España); aquí se traduce al pintar cada texto.
// - Idioma: el elegido en AJUSTES (localStorage 'rr.lang') o, la primera vez, el del móvil (quien ya jugaba sigue en español). Español de otros países → Latinoamérica; idioma
//   sin traducción → inglés.
// - Diccionarios en js/lang/<idioma>.js (solo se descarga el del idioma elegido). Los genera tools/i18n (ver LEEME.md).
// - Frases con huecos: «Premio {0}» reconoce «Premio 1.500 €» y lo que va en el hueco también se traduce si se puede.
// - Lo que no esté en el diccionario se queda en español (nunca rompe nada).
(function (root) {
  'use strict';
  const LANGS = [['es', 'Español (España)', 'es-ES'], ['es-419', 'Español (Latinoamérica)', 'es-419'], ['en', 'English', 'en-US'],
    ['pt', 'Português (Brasil)', 'pt-BR'], ['fr', 'Français', 'fr-FR'], ['de', 'Deutsch', 'de-DE'], ['it', 'Italiano', 'it-IT']];
  const has = code => LANGS.some(l => l[0] === code);
  function detect() {
    try {
      const s = localStorage.getItem('rr.lang'); if (s && has(s)) return s;
      // quien ya jugaba antes de v0.87 lo hacía en español: no se le cambia el idioma de golpe (puede cambiarlo en AJUSTES)
      for (let i = 0; i < localStorage.length; i++) if (/^rr\./.test(localStorage.key(i) || '')) { localStorage.setItem('rr.lang', 'es'); return 'es'; }
      const d = fromDevice(); localStorage.setItem('rr.lang', d); return d;   // jugador nuevo: el idioma del móvil, y se guarda
    } catch (e) { /* sin almacenamiento */ }
    return fromDevice();
  }
  function fromDevice() {
    const list = (root.navigator && (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language])) || [];
    for (const raw of list) {
      const l = String(raw || '').toLowerCase(), base = l.split('-')[0];
      if (base === 'es') return l === 'es' || l === 'es-es' ? 'es' : 'es-419';
      if (has(base)) return base;
      if (base === 'gl' || base === 'ca' || base === 'eu') return 'es';   // gallego, catalán, euskera → español de España
    }
    return 'en';
  }
  const lang = detect(), info = LANGS.find(l => l[0] === lang);
  const Z = root.ZA = { lang, langs: LANGS, locale: info[2], name: info[1], dict: null, L: s => s };
  try { document.documentElement.lang = lang; } catch (e) { /* sin documento */ }
  // el diccionario se carga antes que el resto del juego (mismo origen, así que no lo frena ningún navegador)
  if (lang !== 'es' && root.document && document.readyState === 'loading') document.write('<script src="js/lang/' + lang + '.js"><\/script>');

  // ---------- traductor ----------
  let EX = null, UP = null, TPL = [];
  const KEEP = ['ZONA', 'AZUL', 'ZONA AZUL', 'Zona Azul', 'Nils'];   // el nombre del juego (logo) no se traduce
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function compile(D) {
    EX = Object.create(null); TPL = [];
    for (const k in D.exact || {}) if (D.exact[k]) EX[k] = D.exact[k];
    // variantes que el juego pinta: «Medallas:» → «Medallas», «Desierto (atardecer)» → «Desierto», y en MAYÚSCULAS
    for (const k of Object.keys(EX)) {
      const v = EX[k];
      if (/:$/.test(k) && !EX[k.slice(0, -1).trim()]) EX[k.slice(0, -1).trim()] = v.replace(/\s*:$/, '');
      const i = k.indexOf(' ('), j = v.indexOf(' (');
      if (i > 0 && j > 0 && /\)$/.test(k) && !EX[k.slice(0, i)]) EX[k.slice(0, i)] = v.slice(0, j);
    }
    for (const k of KEEP) delete EX[k];
    UP = Object.create(null); for (const k in EX) { const u = k.toUpperCase(); if (u !== k && !(u in UP)) UP[u] = EX[k].toUpperCase(); }
    for (const k of KEEP) delete UP[k];   // «Azul» (color) sí se traduce, pero «AZUL» del logo no
    const tpls = Object.assign({}, D.tpl || {});
    // textos con {apodo}, {nombre}…: también son frases con huecos
    for (const k in EX) if (/\{\w+\}/.test(k)) tpls[k] = EX[k];
    for (const k in tpls) {
      const out = tpls[k]; if (!out) continue;
      const names = [], parts = k.split(/\{(\w+)\}/);
      let re = '^', lit = '';
      parts.forEach((p, i) => { if (i % 2) { names.push(p); re += '([\\s\\S]*?)'; } else { re += esc(p); if (p.trim().length > lit.length) lit = p.trim(); } });
      if (!names.length || !lit) continue;
      let o = out; names.forEach((n, i) => { o = o.split('{' + n + '}').join('\u0000' + i + '\u0000'); });
      // «débil»: lo fijo es una palabra corta («Nv {0}», «{0} de {1}»): solo vale si los huecos son números
      const fixed = parts.filter((p, i) => !(i % 2)).join(' '), weak = (fixed.match(/\p{L}/gu) || []).length < 4;
      TPL.push({ re: new RegExp(re + '$'), lit, out: o, size: k.length - names.length * 3, weak });
    }
    TPL.sort((a, b) => b.size - a.size);   // la frase más concreta primero
  }
  function tr(s, depth) {
    const x = EX[s] || UP[s]; if (x) return x;
    const t = s.trim();
    if (t !== s && t) { const y = EX[t] || UP[t]; if (y) return s.replace(t, y); }
    if (depth > 2 || t.length < 2) return s;
    // v2.0: antes que las plantillas, la frase entera sin su símbolo («✔ Gana a una banda en 4 contra 4») o sin sus comillas («…»)
    const q0 = /^«[^«»]+»$/.test(t) ? ['«', t.slice(1, -1), '»'] : affix(s, false); if (q0) { const y = EX[q0[1]] || UP[q0[1]]; if (y) return q0[0] + y + q0[2]; }
    for (const T of TPL) {
      if (!s.includes(T.lit)) continue;
      const m = T.re.exec(s); if (!m) continue;
      if (T.weak && !m.slice(1).every(g => NUM.test(g))) continue;
      return T.out.replace(/\u0000(\d+)\u0000/g, (_, i) => tr(m[+i + 1] || '', depth + 1));
    }
    // símbolos delante/detrás: «🔒Timbre», «• Pintura gris», «(trofeos)»
    const pre = digits => { const a = affix(s, digits); if (!a) return null; const core = tr(a[1], depth + 1); return core !== a[1] ? a[0] + core + a[2] : null; };
    if (depth < 2) { const r = pre(false); if (r) return r; }
    // frases unidas («Francia · Utilitario francés», «Jefe: La Jefa · Toro»): se traduce cada trozo (antes de quitar números:
    // si no, «Francia · … de los 80» perdía el «80» y se quedaba a medias)
    if (depth < 2) for (const sep of SEPS) if (s.includes(sep)) {
      const ps = s.split(sep), out = ps.map(p => tr(p, depth + 1));
      if (out.some((p, i) => p !== ps[i])) return out.join(sep);
    }
    // números delante/detrás: «1. Sacarlo del granero», «5 mil €»
    if (depth < 2) { const r = pre(true); if (r) return r; }
    return s;
  }
  // separa lo de delante y detrás que no son letras (con o sin números): [delante, centro, detrás] o null
  const isL = ch => /\p{L}/u.test(ch);
  function affix(s, digits) {
    const keepA = digits ? '¿¡«"¼½¾' : '¿¡«"¼½¾0123456789', keepB = digits ? '?!.»")' : '?!.»")0123456789';
    let a = 0, b = s.length;
    while (a < b && !isL(s[a]) && !keepA.includes(s[a])) a++;
    while (b > a && !isL(s[b - 1]) && !keepB.includes(s[b - 1])) b--;
    if (a === 0 && b === s.length) return null;
    const core = s.slice(a, b); if (!/\p{L}/u.test(core)) return null;
    return [s.slice(0, a), core, s.slice(b)];
  }
  const NUM = /^[\s\d.,:%+\-−—×/~#º°]*$/, SEPS = [' · ', ' — ', ' → ', ': ', ' | ', ' / '];
  // textos fijos en `cache`; los que llevan números (tiempos, velocidades) en `dyn`, y si con esa forma («##.### s») no hubo
  // nada que traducir, `none` lo recuerda y no se vuelve a buscar (para que la carrera no gaste en traducir el cronómetro)
  const cache = new Map(), dyn = new Map(), none = new Set();
  function L(s) {
    if (!EX || typeof s !== 'string' || !s) return s;
    let r = cache.get(s); if (r !== undefined) return r;
    if (!/\d/.test(s)) { r = tr(s, 0); if (cache.size > 8000) cache.clear(); cache.set(s, r); return r; }
    r = dyn.get(s); if (r !== undefined) return r;
    const sk = s.replace(/\d/g, '#'); if (none.has(sk)) return s;
    r = tr(s, 0);
    if (r === s) { if (none.size > 3000) none.clear(); none.add(sk); }
    else { if (dyn.size > 3000) dyn.clear(); dyn.set(s, r); }
    return r;
  }
  // js/lang/<idioma>.js llama a ZA.load({ exact: {...}, tpl: {...} })
  Z.load = D => { if (!D) return; Z.dict = D; compile(D); cache.clear(); dyn.clear(); none.clear(); Z.L = L; translateDom(root.document && document.body); };
  Z.t = s => Z.L(s);

  // ---------- textos de la página (cuenta, avisos, cajas de texto) ----------
  const seen = new WeakMap(), seenA = new WeakMap();
  const ATTR = ['placeholder', 'aria-label', 'title', 'alt'];
  function node(n) {
    if (n.nodeType === 3) {
      const v = n.nodeValue; if (!v || !v.trim() || seen.get(n) === v) return;
      const p = n.parentNode; if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) return;
      const k = v.replace(/\s+/g, ' ').trim(), o = L(k);
      const out = o === k ? v : v.match(/^\s*/)[0] + o + v.match(/\s*$/)[0]; seen.set(n, out); if (out !== v) n.nodeValue = out;
    } else if (n.nodeType === 1) {
      // cada atributo se traduce una vez (si el juego lo cambia, otra vez); nunca se traduce lo ya traducido
      let done = seenA.get(n); if (!done) seenA.set(n, done = {});
      for (const a of ATTR) { const v = n.getAttribute(a); if (v && done[a] !== v) { const o = L(v); done[a] = o; if (o !== v) n.setAttribute(a, o); } }
      if (n.nodeName === 'INPUT' && /^(button|submit)$/i.test(n.type) && n.value && done.value !== n.value) { const o = L(n.value); done.value = o; if (o !== n.value) n.value = o; }
    }
  }
  function translateDom(el) {
    if (!EX || !el) return;
    const w = document.createTreeWalker(el, 5 /* elementos y texto */); node(el);
    for (let n = w.nextNode(); n; n = w.nextNode()) node(n);
    try { const o = L(document.title); if (o !== document.title) document.title = o; } catch (e) { /* nada */ }
  }
  if (root.document && root.MutationObserver) {
    const start = () => {
      translateDom(document.body);
      new MutationObserver(ms => { if (!EX) return; for (const m of ms) {
        if (m.type === 'characterData') node(m.target);
        else if (m.type === 'attributes') node(m.target);
        else m.addedNodes.forEach(n => translateDom(n));
      } }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }

  // cambiar de idioma: se guarda y se recarga (la partida ya está guardada en el móvil)
  Z.set = async code => {
    if (!has(code)) return;
    try { localStorage.setItem('rr.lang', code); } catch (e) { /* sin almacenamiento */ }
    try { if (root.Save) Save.write(); if (root.AccountCloud && AccountCloud.flush) await Promise.race([AccountCloud.flush(), new Promise(r => setTimeout(r, 3000))]); } catch (e) { /* se recarga igual */ }
    location.reload();
  };
})(window);
