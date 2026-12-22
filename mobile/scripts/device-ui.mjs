// Habla con el WebView del emulador (DevTools por adb forward tcp:9222) para comprobar el juego por dentro.
const step = process.argv[2];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pages = await (await fetch('http://127.0.0.1:9222/json')).json();
const page = pages.find(p => p.type === 'page') || pages[0];
if (!page) throw Error('No hay WebView');
const ws = new WebSocket(page.webSocketDebuggerUrl); let id = 0; const wait = {};
await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = ko; });
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
const ev = expr => new Promise(ok => { const i = ++id; wait[i] = m => ok(m.result && m.result.result ? m.result.result.value : undefined); ws.send(JSON.stringify({ id: i, method: 'Runtime.evaluate', params: { expression: expr, returnByValue: true, awaitPromise: true } })); });
async function until(expr, what, ms = 60000) { const t = Date.now(); while (Date.now() - t < ms) { if (await ev(expr)) return; await sleep(500); } throw Error('No pasó: ' + what + ' · estado ' + await ev('JSON.stringify({mode: window.G && G.mode, app: window.RR_APP, acc: document.getElementById("account").open})')); }
const tapCenter = `(()=>{const c=document.getElementById('game'),r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+r.width/2,clientY:r.top+r.height*0.55,bubbles:true,pointerId:1}));c.dispatchEvent(new PointerEvent('pointerup',{clientX:r.left+r.width/2,clientY:r.top+r.height*0.55,bubbles:true,pointerId:1}));return 1})()`;
if (step === 'boot') {
  await until('window.RR_APP === "android" && !!window.G && !!window.Cars', 'el juego cargó en modo app');
  await until('getComputedStyle(document.getElementById("google-login")).display === "none"', 'Google oculto');
  await until('!document.getElementById("auth-controls").disabled || !document.getElementById("account").open', 'la cuenta está lista');
  await until('!AccountCloud.cargando', 'la portada enseña JUGAR'); await ev('AccountCloud.fuera && AccountCloud.jugar(), G.mode = "home", 1'); // v2.0: portada con JUGAR, sin ventana de cuenta
  for (let i = 0; i < 20 && (await ev('G.mode')) !== 'home'; i++) { await ev(tapCenter); await sleep(800); }
  await until('G.mode === "home"', 'llegar al menú');
  console.log('Arranque: modo app, sin Google, sin cuenta y en el menú.', await ev('JSON.stringify({coches: Object.keys(Cars.BODIES).length, dinero: G.save.money})'));
} else if (step === 'back') {
  await until('!!window.G', 'el juego sigue vivo tras volver'); await ev('G.mode = "dealer", 1'); await sleep(800);
  console.log('Concesionario abierto para probar atrás:', await ev('G.mode'));
} else if (step === 'avisos') { // v0.79: el permiso lo da adb (pm grant) antes de este paso
  await until('!!(window.RRNative && RRNative.notif && G.Avisos)', 'el puente de avisos existe');
  const st = await ev('RRNative.notif.state()'); if (st !== 'granted') throw Error('Permiso de avisos: ' + st);
  const n = await ev('(async () => { G.save.avisos = true; await RRNative.notif.plan(G.Avisos.plan()); return RRNative.notif.pending(); })()');
  if (!(n >= 3)) throw Error('Avisos programados: ' + n);
  await ev('RRNative.notif.show("🎁 Día 2 del premio diario: +3.000 €", "Prueba de Zona Azul: así se ve un aviso.")');
  await ev('RRNative.notif.clear().then(() => 1)');
  console.log('Avisos: permiso concedido,', n, 'programados y uno mostrado.');
} else if (step === 'login') { // v0.82: entrar con correo dentro de la app llega a Firebase y, si falla, explica qué hacer con cuentas de Google
  await ev('document.getElementById("account-button").click(), 1'); await sleep(800);
  await until('document.getElementById("account").open && getComputedStyle(document.getElementById("app-google-note")).display !== "none"', 'la nota de cuentas de Google se ve en la app');
  await ev('(() => { const f = document.getElementById("account-form"); f.elements.email.value = "qa-no-existe-" + Date.now() + "@example.com"; f.elements.password.value = "prueba-de-la-app-123"; f.querySelector("button[value=login]").click(); return 1; })()');
  // v0.88: sin depender del idioma (el emulador está en inglés y el juego se pone en inglés desde v0.87)
  const L = s => `(window.ZA ? ZA.L(${JSON.stringify(s)}) : ${JSON.stringify(s)}).replace(/[.?¿]/g, '')`;
  await until(`document.getElementById("account-message").textContent.includes(${L('Correo o contraseña incorrectos.')})`, 'Firebase contesta desde la app', 30000);
  const msg = await ev('document.getElementById("account-message").textContent');
  if (!await ev(`document.getElementById("account-message").textContent.includes(${L('¿Olvidaste la contraseña?')})`)) throw Error('Falta la pista para cuentas de Google: ' + msg);
  console.log('Cuenta: la app habla con Firebase y explica qué hacer:', msg);
  await ev('document.getElementById("guest-play").click(), 1'); await sleep(800);
} else if (step === 'home') {
  await until('G.mode === "home"', 'el botón atrás vuelve al menú', 10000); console.log('Atrás: vuelve al menú.');
}
ws.close();
