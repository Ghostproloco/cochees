// v0.35: qué dispositivo es y si está en vertical. Zona Azul (antes Redline Rush) se juega SOLO en horizontal: en un móvil o tableta en vertical
// sale la pantalla «Gira el móvil» (#girar) y el juego se pausa (main.js). En el ordenador no se bloquea nada.
(function (root) {
  'use strict';
  const nav = root.navigator || {}, ua = nav.userAgent || '', mm = q => !!(root.matchMedia && root.matchMedia(q).matches);
  const touch = (nav.maxTouchPoints || 0) > 0 || 'ontouchstart' in root;
  const coarse = mm('(pointer:coarse)') || (touch && !mm('(pointer:fine)'));
  const ipadOS = /Macintosh/.test(ua) && touch;              // los iPad modernos dicen que son un Mac
  const ios = /iPhone|iPod/.test(ua) ? 'iphone' : (/iPad/.test(ua) || ipadOS) ? 'ipad' : null;
  const android = /Android/.test(ua);
  const scr = root.screen || { width: 0, height: 0 }, sw = Math.min(scr.width, scr.height), sh = Math.max(scr.width, scr.height), dpr = root.devicePixelRatio || 1;
  const kind = ios || (android ? (/Mobile/.test(ua) ? 'android' : 'android-tablet') : coarse && touch ? 'tablet' : 'ordenador');
  // iPhone: Safari no dice el modelo; se deduce por el tamaño de la pantalla (puntos) y la densidad
  const IPHONES = {
    '320x568@2': 'iPhone SE (1.ª gen.)', '375x667@2': 'iPhone SE / 6 / 7 / 8', '414x736@3': 'iPhone 6 / 7 / 8 Plus',
    '375x812@3': 'iPhone X / XS / 11 Pro / mini', '414x896@2': 'iPhone XR / 11', '414x896@3': 'iPhone XS Max / 11 Pro Max',
    '360x780@3': 'iPhone 12 / 13 mini', '390x844@3': 'iPhone 12 / 13 / 14 / 16e', '428x926@3': 'iPhone 12 / 13 Pro Max / 14 Plus',
    '393x852@3': 'iPhone 14 Pro / 15 / 15 Pro / 16', '430x932@3': 'iPhone 14 Pro Max / 15 Plus / 15 Pro Max / 16 Plus',
    '402x874@3': 'iPhone 16 Pro / 17 / 17 Pro', '440x956@3': 'iPhone 16 Pro Max / 17 Pro Max', '420x912@3': 'iPhone Air',
  };
  let name = kind === 'iphone' ? (IPHONES[sw + 'x' + sh + '@' + Math.round(dpr)] || 'iPhone')
    : kind === 'ipad' ? 'iPad' : android ? ((ua.match(/Android [\d.]+; ([^;)]+?)(?: Build|\))/) || [])[1] || 'Android') : kind === 'tablet' ? 'Tableta' : 'Ordenador';
  if (name === 'K') name = 'Android'; // Chrome recorta el modelo en el agente: se pide aparte (abajo)
  const notch = kind === 'iphone' && sh >= 780;                   // muesca o isla dinámica
  const mem = nav.deviceMemory || 0, cores = nav.hardwareConcurrency || 0;
  // modo ahorro: móviles viejos o con poca memoria (menos humo y menos resolución)
  const low = (kind === 'iphone' && sh <= 736) || (mem && mem <= 3) || (android && cores && cores <= 4);
  const standalone = mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)') || nav.standalone === true;
  const D = root.DEVICE = {
    kind, name, touch, coarse, dpr, low: !!low, notch, standalone, mobile: kind !== 'ordenador',
    portrait: () => D.mobile && root.innerHeight > root.innerWidth,
    hint: kind === 'iphone' || kind === 'ipad' ? '¿No gira? Abre el Centro de control y quita el candado de rotación 🔒'
      : android ? '¿No gira? Activa «Girar automáticamente» en los ajustes rápidos' : 'Gira la pantalla para jugar', // v1.12: antes «tableta» (salía en aparatos que no se reconocen)
    // Android: pantalla completa y orientación bloqueada en horizontal (Safari en iPhone no lo permite: allí avisa #girar)
    lock() {
      if (!android) return;
      const go = () => { try { const p = scr.orientation && scr.orientation.lock && scr.orientation.lock('landscape'); if (p && p.catch) p.catch(() => {}); } catch (e) { /* no se puede */ } };
      const de = root.document.documentElement;
      if (!standalone && !root.document.fullscreenElement && de.requestFullscreen) de.requestFullscreen({ navigationUI: 'hide' }).then(go, go); else go();
    },
  };
  if (nav.userAgentData && nav.userAgentData.getHighEntropyValues && android) nav.userAgentData.getHighEntropyValues(['model']).then(v => { if (v && v.model) D.name = v.model; }).catch(() => {});
  // pantalla «Gira el móvil»: va dentro del diálogo de la cuenta si está abierto (si no, el diálogo la taparía)
  function update() {
    const v = D.portrait(), html = root.document.documentElement, el = root.document.getElementById('girar');
    html.classList.toggle('vertical', v);
    if (!el) return;
    const dlg = root.document.querySelector('dialog[open]'), host = v && dlg ? dlg : root.document.body;
    if (el.parentNode !== host) host.appendChild(el);
    const h = el.querySelector('.gr-hint'); if (h && h.textContent !== D.hint) h.textContent = D.hint;
  }
  D.update = update;
  root.addEventListener('resize', update); root.addEventListener('orientationchange', () => setTimeout(update, 120));
  if (root.matchMedia) { const q = root.matchMedia('(orientation: portrait)'); q.addEventListener ? q.addEventListener('change', update) : q.addListener && q.addListener(update); }
  setInterval(() => { if (D.portrait()) update(); }, 600); // por si se abre un diálogo estando en vertical
  update();
})(typeof window !== 'undefined' ? window : globalThis);
