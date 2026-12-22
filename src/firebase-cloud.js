import { initializeApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, sendEmailVerification, GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail, signOut, connectAuthEmulator,
  EmailAuthProvider, reauthenticateWithCredential, reauthenticateWithPopup, deleteUser } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, runTransaction, serverTimestamp, connectFirestoreEmulator, deleteDoc } from 'firebase/firestore';
import config from '../firebase.web.json';
const G = window.G, panel = document.getElementById('account'), form = document.getElementById('account-form');
const profileForm = document.getElementById('profile-form'), message = document.getElementById('account-message');
const badge = document.getElementById('cloud-status'), button = document.getElementById('account-button');
const controls = document.getElementById('auth-controls'), reloadButton = document.getElementById('reload-cloud'), keepButton = document.getElementById('keep-local');
const retryButton = document.getElementById('retry-load'), showPass = document.getElementById('show-pass');
let auth, db, generation = 0, pending = null, lastAttempt = 0;
let state = { uid: null, profile: null, revision: 0, ready: false, conflict: false, dirty: false, json: '', confirmed: '', lastSave: 0, loadFailed: false };
let loading = false, lastLoad = 0;
const cacheKey = uid => 'rr.cloud.' + uid;
let legacy = null;
function readLegacy() { // partida local (de antes de las cuentas o jugada sin cuenta), para ofrecer importarla
  legacy = null;
  try { if (!localStorage.getItem('rr.legacyImported')) legacy = JSON.parse(localStorage.getItem('rr.save')); } catch {}
  if (!legacy?.cars || typeof legacy.cars !== 'object') legacy = null;
}
readLegacy();
// v0.22: jugar sin cuenta (guardado solo en este dispositivo, como antes)
const localLoad = Save.load.bind(Save), localWrite = Save.write.bind(Save);
const guestPref = () => { try { return localStorage.getItem('rr.guest') === '1'; } catch { return false; } };
const title = document.getElementById('account-title'), guestButton = document.getElementById('guest-play');
const errors = { 'auth/invalid-credential': 'Correo o contraseña incorrectos.', 'auth/wrong-password': 'Correo o contraseña incorrectos.', 'auth/user-not-found': 'Correo o contraseña incorrectos.', 'auth/email-already-in-use': 'Ya existe esa cuenta. Pulsa Entrar.',
  'auth/weak-password': 'Usa al menos 10 caracteres.', 'auth/password-does-not-meet-requirements': 'La contraseña debe tener entre 10 y 128 caracteres.',
  'auth/invalid-email': 'Introduce un correo válido.', 'auth/popup-closed-by-user': 'Se ha cerrado la ventana de Google.',
  'auth/popup-blocked': 'Permite la ventana de Google o entra con correo.', 'auth/unauthorized-domain': 'Este dominio aún no está autorizado en Firebase.',
  'auth/network-request-failed': 'No hay conexión. Vuelve a intentar.', 'auth/too-many-requests': 'Espera un poco antes de volver a intentar.',
  'resource-exhausted': 'Se ha alcanzado la cuota gratuita. Tu progreso queda guardado en este dispositivo y se reintentará más tarde.',
  'permission-denied': 'Firebase ha rechazado el guardado. Tu copia local se conserva; reintenta o carga la partida de la nube.',
};
const say = text => { message.textContent = text; };
const status = text => { badge.textContent = text; };
// v0.88: cada fallo se explica por lo que es. «Correo o contraseña incorrectos» SOLO cuando Firebase Auth rechaza los datos;
// los cortes de red, la nube que no contesta o un guardado rechazado tienen su propio mensaje (antes salía el texto técnico en inglés).
const CREDENCIALES = ['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-login-credentials'];
const SIN_RED = ['auth/network-request-failed', 'auth/timeout', 'unavailable'];
const NO_RESPONDE = ['cloud/timeout', 'deadline-exceeded'];
const MAL_DATOS = 'Correo o contraseña incorrectos. Revisa que el correo esté bien escrito. Si aún no tienes cuenta, pulsa CREAR CUENTA. Si no recuerdas la contraseña, pulsa «¿Olvidaste la contraseña?».';
const MAL_DATOS_APP = 'Correo o contraseña incorrectos. Revisa que el correo esté bien escrito. Si aún no tienes cuenta, pulsa CREAR CUENTA. Si no recuerdas la contraseña o tu cuenta es de Google, pulsa «¿Olvidaste la contraseña?».';
function kind(e) {
  const code = e?.code || '';
  if (CREDENCIALES.includes(code)) return 'credenciales';
  if (SIN_RED.includes(code) || (code && navigator.onLine === false)) return 'red';
  if (NO_RESPONDE.includes(code)) return 'nube';
  return code ? 'otro' : 'propio';
}
function explain(e) {
  const code = e?.code || '', k = kind(e);
  if (k === 'credenciales') return window.RR_APP ? MAL_DATOS_APP : MAL_DATOS;
  if (k === 'red') return 'No hay conexión. Vuelve a intentar.';
  if (k === 'nube') return 'La nube no responde. Vuelve a intentar en un momento.';
  if (errors[code]) return errors[code];
  if (k === 'propio') return e?.message || 'No se pudo conectar. Reintenta.';   // nuestros avisos (ya en español)
  return (code.startsWith('auth/') ? 'No se pudo entrar. Vuelve a intentar.' : 'No se pudo conectar con la nube. Vuelve a intentar.') + ' (' + code + ')';
}
const report = e => { const text = explain(e); say(text); status('☁ ' + (kind(e) === 'credenciales' ? 'Correo o contraseña incorrectos.' : text)); };
const number = (v, max, fallback = 0) => Number.isFinite(v) ? Math.min(max, Math.max(0, Math.round(v))) : fallback;
function normalize(raw) {
  const fresh = Save.fresh(), s = { ...fresh, ...JSON.parse(JSON.stringify(raw || {})) };
  s.money = number(s.money, 1000000000, fresh.money); s.gems = number(s.gems, 1000000, fresh.gems);
  s.stats = { ...fresh.stats, ...(s.stats || {}) };
  s.stats.races = number(s.stats.races, 100000000); s.stats.wins = Math.min(s.stats.races, number(s.stats.wins, 100000000));
  s.stats.earned = number(s.stats.earned, 1000000000000);
  s.cars = Object.fromEntries(Object.entries(s.cars || {}).filter(([id,c]) => Object.hasOwn(Cars.BODIES,id) && c && typeof c==='object').slice(0,100)
    .map(([id,c]) => [id, { ...c, look: { ...Cars.defaultCfg(id), ...(c.look || {}), body:id }, up: c.up && typeof c.up==='object' ? c.up : {} }]));
  if (!Object.keys(s.cars).length) s.cars = fresh.cars;
  if (!s.cars[s.cur]) s.cur = Object.keys(s.cars)[0];
  if (!Scenes.SCENES[s.map]) s.map = 'ciudad';
  for (const [k,v] of Object.entries(Save.extras())) if (s[k] == null) s[k] = v;
  return s;
}
function cacheRead(uid) { try { const c = JSON.parse(localStorage.getItem(cacheKey(uid))); return c?.uid===uid ? c : null; } catch { return null; } }
function cacheWrite() {
  if (!state.uid || !state.profile) return;
  try { localStorage.setItem(cacheKey(state.uid), JSON.stringify({ uid:state.uid, profile:state.profile, revision:state.revision, save:JSON.parse(state.json), pending:state.dirty })); } catch { status('☁ No se pudo guardar la copia del dispositivo'); }
}
function resetInput() {
  G.Race?.releaseAll?.();
  if (G.Libre?.input) { G.Libre.input.gas = false; G.Libre.input.brake = false; G.Libre.input.ids = {}; }
}
function showAccount(text) {
  resetInput(); if (!panel.open) panel.showModal(); if (text) say(text);
  const signed = !!auth?.currentUser;
  // v0.88: si la cuenta entró pero la partida no se pudo leer, NO es una cuenta nueva: nada de «Crea tu piloto»
  const failed = signed && state.loadFailed;
  title.textContent = signed ? (state.profile || failed ? 'Tu cuenta' : 'Crea tu piloto') : state.guest ? 'Guarda tu partida' : 'Entra a tu garaje';
  guestButton.hidden = signed;
  guestButton.firstChild.textContent = state.guest ? 'Seguir sin cuenta ' : 'Jugar sin cuenta ';
  form.hidden = signed; profileForm.hidden = !signed || !!state.profile || failed; retryButton.hidden = !failed;
  document.getElementById('session-actions').hidden = !signed || !state.profile;
  document.getElementById('signout').hidden = !signed;
  document.getElementById('delete-account').hidden = !signed; if (!signed) document.getElementById('delete-form').hidden = true;
  reloadButton.hidden = !state.conflict; keepButton.hidden = !state.conflict || !state.local;
  document.getElementById('continue-game').parentElement.hidden = state.conflict; // en conflicto, primero se elige copia
  if (signed && !state.profile && !failed) readLegacy();
  document.getElementById('import-row').hidden = !legacy;
}
// v2.0: la portada. Sin sesión no se abre ninguna ventana: se ve el juego, JUGAR y «Ya tengo cuenta».
// «cuenta» dice si en este móvil hubo una sesión: entonces se espera a que cargue antes de enseñar JUGAR.
const cuentaPref = () => { try { return localStorage.getItem('rr.cuenta') === '1' || Object.keys(localStorage).some(k => k.startsWith('rr.cloud.')); } catch { return false; } };
const portada = () => { state.fuera = true; state.cargando = false; status('☁ Sin cuenta'); if (G.mode !== 'title' && G.mode !== 'pique') G.mode = 'title'; if (panel.open) panel.close(); }; // v2.0.1: quien abre un pique ya está en su pantalla: no se le saca al responder Firebase
function jugar() { if (state.cargando || auth?.currentUser) return; guest(); if (G.mode === 'title') { if (G.Inicio) G.Inicio.entrar(); else G.mode = 'home'; } }
function guest() {
  if (state.guest) { if (panel.open) panel.close(); return; }
  state = { uid: null, profile: null, revision: 0, ready: true, conflict: false, dirty: false, json: '', confirmed: '', lastSave: 0, guest: true };
  try { localStorage.setItem('rr.guest', '1'); } catch {}
  Save.write = localWrite; localLoad(); G.mode = G.mode === 'title' ? 'title' : 'home';
  Snd.setOn(G.save.sound); button.textContent = 'Entrar'; status('👤 Sin cuenta · guardado en este dispositivo');
  if (panel.open) panel.close();
}
function adopt(data, cached = false) {
  G.save = normalize(data.save); G.profile = { name:data.profile.name };
  Object.assign(state, { profile:data.profile, revision:data.revision ?? data.rev, ready:true, conflict:false, json:JSON.stringify(G.save), dirty:!!data.pending });
  state.confirmed = state.dirty ? '' : state.json; state.lastSave = Date.now();
  try { localStorage.setItem('rr.cuenta', '1'); } catch {}
  state.fuera = state.cargando = false; G.mode = 'home'; if (G.ScreenUI) G.ScreenUI.dailyDone = false;
  Snd.setOn(G.save.sound); setPilot(data.profile.name);
  cacheWrite(); if (panel.open) panel.close();
  status(cached ? '☁ Sin conexión · copia en este móvil' : state.dirty ? '☁ Pendiente de sincronizar' : '☁ Guardado');
}
// v0.58: CONFLICTO entre la copia de este móvil y la de la nube: se ven las dos y se elige cuál seguir
const same = (a, b) => { try { return JSON.stringify(normalize(a)) === JSON.stringify(normalize(b)); } catch { return false; } };
const resumen = s => { if (!s) return '—'; const n = normalize(s); return Math.round(n.money).toLocaleString('es-ES') + ' € · ' + n.gems + ' ♦ · ' + Object.keys(n.cars).length + ' coches · ' + n.stats.races + ' carreras'; };
function setPilot(name) { if (!name) return; document.getElementById('pilot-show').textContent = name; document.getElementById('pilot-initial').textContent = (name[0] || 'R').toUpperCase(); button.textContent = name; }
function conflict(profile, local, cloud) {
  state.profile = profile || state.profile; state.conflict = true; state.ready = false; state.local = local; setPilot(state.profile?.name);
  showAccount('Hay dos copias distintas de tu partida. Elige con cuál sigues (la otra se guarda aparte en este móvil).\n📱 Este móvil: ' + resumen(local) + '\n☁ Nube: ' + resumen(cloud));
}
// sigue con la copia de este móvil: la sube encima de la de la nube
// v0.85: la nube solo acepta +1.000.000 € y +2.000 ♦ por guardado (reglas de Firestore). Si hay más pendiente
// (compra grande, regalos, mucho rato sin conexión) se sube por escalones en vez de quedarse rechazado para siempre.
const LIMITE = { money: 1000000, gems: 2000 };
function escalon(save, cur) { if (!cur) return null; let cut = null;
  for (const k in LIMITE) { const top = Math.max(0, Math.round(Number(cur[k]) || 0)) + LIMITE[k]; if (save[k] > top) { cut = cut || { ...save }; cut[k] = top; } }
  return cut; }
async function keepLocal(retry = true) {
  const uid = auth.currentUser?.uid, local = state.local, stamp = generation; if (!uid || !local) return;
  say('Subiendo la copia de este móvil…');
  try {
    const save = normalize(local); let rev = 0, profile = null, step = null;
    await runTransaction(db, async tx => { const ref = doc(db,'cloudSaves',uid), cur = await tx.get(ref); if (!cur.exists()) throw Error('No hay partida en la nube.');
      const d = cur.data(); rev = d.rev + 1; profile = d.profile; step = escalon(save, d.save);
      try { localStorage.setItem('rr.conflict.'+uid+'.'+Date.now(), JSON.stringify({ save: d.save, rev: d.rev })); } catch {}
      tx.update(ref, { save: step || save, rev, updatedAt: serverTimestamp() }); });
    if (stamp !== generation) return;
    // si solo subió un escalón, el resto queda pendiente y flush() lo sigue subiendo
    state.local = null; adopt({ profile, save, rev, pending: !!step }); if (step) setTimeout(flush, 50);
  } catch (e) {
    // v0.82: la nube pide 1 s entre guardados; si la otra copia se acaba de guardar, se reintenta una vez
    if (e.code === 'permission-denied' && retry) { await new Promise(r => setTimeout(r, 1300)); if (stamp === generation) return keepLocal(false); return; }
    if (e.code === 'permission-denied') say('La nube no acepta esa copia (demasiado dinero o diamantes de golpe respecto a la otra). Usa la de la nube.'); else report(e); }
}
function noteSave() {
  if (!state.ready || !state.uid) return;
  const s = normalize(G.save), json = JSON.stringify(s);
  if (json===state.json) return;
  state.json=json; state.dirty=json!==state.confirmed; cacheWrite();
  status(navigator.onLine ? '☁ Cambios pendientes' : '☁ Sin conexión · copia en este móvil');
}
Save.load = () => (G.save = Save.fresh());
Save.write = noteSave;
guestButton.onclick = () => { // v0.83: la primera vez, del botón al menú (con la bienvenida de Nils) sin pasar por «TOCA PARA EMPEZAR»
  const nuevo = !state.guest; guest(); if (G.Inicio && G.Inicio.on) { if (nuevo && G.mode === 'title') G.Inicio.entrar(); return; }
  if (nuevo && G.mode === 'title' && !(G.save && G.save.tut && G.save.tut.race)) { try { Snd.init(); } catch {} G.mode = 'home'; }
};
async function loadCloud(force = false) {
  if (!auth.currentUser) return;
  const stamp = generation, uid = auth.currentUser.uid, cached = cacheRead(uid);
  state.ready=false; loading=true; lastLoad=Date.now(); status('☁ Cargando tu partida…');
  if (state.loadFailed) say('Cargando tu partida…');
  try {
    const snapshot = await Promise.race([getDocFromServer(doc(db,'cloudSaves',uid)), new Promise((_,reject)=>setTimeout(()=>{const e=Error('Sin respuesta de la nube.');e.code='cloud/timeout';reject(e);},12000))]);
    if (stamp!==generation) return;
    state.loadFailed=false;
    if (!snapshot.exists()) { state.profile=null; showAccount('Elige tu nombre de piloto y tu edad. Puedes usar un apodo.'); return; }
    const data=snapshot.data();
    if (!force && cached?.pending) {
      if (cached.revision===data.rev) { adopt(cached); await flush(); return; }
      // v0.58: en el iPhone el guardado puede llegar a la nube sin que el móvil se entere: si las dos copias son iguales, no hay conflicto
      if (same(cached.save, data.save)) { adopt(data); return; }
      conflict(data.profile, cached.save, data.save); return;
    }
    if (force && cached?.pending) { try { localStorage.setItem('rr.conflict.'+uid+'.'+Date.now(),JSON.stringify(cached)); } catch {} }
    adopt(data);
  } catch(e) {
    if (stamp!==generation) return;
    if (cached?.profile && !force) { adopt(cached,true); return; }
    // v0.88: Firebase Auth YA aceptó el correo y la contraseña; lo que falla es leer la partida. Se dice así,
    // con REINTENTAR (y se reintenta solo), en vez de enseñar «Crea tu piloto» y el error técnico.
    state.ready=false; state.loadFailed=true;
    say('Has entrado en tu cuenta, pero no se pudo cargar tu partida. Tus motos y tu dinero siguen guardados en la nube. Pulsa REINTENTAR.');
    status('☁ ' + explain(e)); showAccount();
  } finally { if (stamp===generation) loading=false; }
}
async function flush() {
  if (pending) return pending;
  if (!state.ready || !state.uid || !state.dirty || state.conflict) return;
  const uid=state.uid, stamp=generation, revision=state.revision, json=state.json; let again=false;
  lastAttempt=Date.now(); status('☁ Guardando…');
  pending=(async()=>{
    // Coalesce sliders/multiple rewards, and respect the server's 1 s write interval.
    const wait=Math.max(0,1500-(Date.now()-state.lastSave)); if (wait) await new Promise(r=>setTimeout(r,wait));
    if (stamp!==generation || !auth.currentUser || auth.currentUser.uid!==uid) return;
    const save=JSON.parse(json); let step=null; if (json.length>260000) throw Error('La partida supera el tamaño permitido. La copia local se conserva.');
    await runTransaction(db,async tx=>{
      const ref=doc(db,'cloudSaves',uid), current=await tx.get(ref);
      if (!current.exists() || current.data().rev!==revision) { const e=Error('La partida cambió en otro dispositivo.'); e.code='cloud/conflict'; throw e; }
      step=escalon(save,current.data().save);
      tx.update(ref,{save:step||save,rev:revision+1,updatedAt:serverTimestamp()});
    });
    if (stamp!==generation) return;
    const sent=step?JSON.stringify(step):json;
    state.revision=revision+1; state.confirmed=sent; state.dirty=state.json!==sent; state.lastSave=Date.now(); cacheWrite();
    status(step ? '☁ Subiendo por partes…' : state.dirty ? '☁ Cambios pendientes' : '☁ Guardado');
    if (step) again=true;
  })().catch(e=>{
    if(stamp!==generation)return;
    if(e.code==='cloud/conflict'){
      getDocFromServer(doc(db,'cloudSaves',uid)).then(snap=>{
        if(stamp!==generation||!snap.exists())return;const d=snap.data();
        if(same(JSON.parse(json),d.save)){state.revision=d.rev;state.confirmed=json;state.dirty=state.json!==json;cacheWrite();status(state.dirty?'☁ Cambios pendientes':'☁ Guardado');return;}
        conflict(d.profile,JSON.parse(state.json),d.save);
      }).catch(()=>{conflict(state.profile,JSON.parse(state.json),null);});
    }
    else report(e);
  }).finally(()=>{pending=null; if(again&&stamp===generation)setTimeout(flush,50);});
  return pending;
}
window.AccountCloud={ get ready(){return state.ready;}, get loadFailed(){return !!state.loadFailed;}, get blocked(){return (!state.ready&&!state.fuera)||panel.open||state.conflict;}, get fuera(){return !!state.fuera&&!state.guest;}, get cargando(){return !!state.cargando;}, jugar, flush, get uid(){return state.uid;},
  // v0.32: online en el servidor (api.legendcourt.com): token de sesión de Firebase, nombre de piloto y si quedan cambios por subir
  get guest(){return !!state.guest;}, get dirty(){return !!state.dirty;}, get name(){return state.profile?.name||'';},
  token:(force=false)=>auth?.currentUser?auth.currentUser.getIdToken(force):Promise.resolve(null), open:()=>showAccount() };
for(let age=1;age<=120;age++)profileForm.elements.age.add(new Option(age+' años',age));
button.onclick=()=>showAccount(state.guest?(window.RR_APP?'Entra con tu correo':'Entra con Google o con tu correo')+' y guarda tu partida en la nube. Al crear la cuenta podrás conservar la de este dispositivo.':undefined);
panel.addEventListener('cancel',e=>{if((!state.ready&&!state.fuera)||state.conflict)e.preventDefault();});
form.addEventListener('submit',async e=>{
  e.preventDefault(); const b=e.submitter; b.disabled=true;
  try {say('Conectando…');const email=form.elements.email.value.trim(),password=form.elements.password.value;
    if(b.value==='register'){if(password.length<10)throw Error('Usa al menos 10 caracteres.');const cred=await createUserWithEmailAndPassword(auth,email,password);sendEmailVerification(cred.user).catch(()=>{});} // v0.82: correo verificado = entrar luego con Google no borra la contraseña
    else await signInWithEmailAndPassword(auth,email,password);
    form.elements.password.value='';showPass.checked=false;form.elements.password.type='password';
  }catch(e){report(e);}finally{b.disabled=false;}
});
document.getElementById('google-login').onclick=async()=>{try{await signInWithPopup(auth,new GoogleAuthProvider());}catch(e){report(e);}};
document.getElementById('reset-password').onclick=async()=>{try{const email=form.elements.email.value.trim();if(!email)throw Error('Escribe tu correo primero.');await sendPasswordResetEmail(auth,email);say('Si existe esa cuenta, recibirás instrucciones para recuperar el acceso.');}catch(e){report(e);}};
profileForm.addEventListener('submit',async e=>{
  e.preventDefault();e.submitter.disabled=true;
  const stamp=generation;
  try{
    const profile={name:profileForm.elements.name.value.trim().normalize('NFC'),age:Number(profileForm.elements.age.value)};
    if(!/^[\p{L}\p{N} _.-]{2,24}$/u.test(profile.name)||!Number.isInteger(profile.age)||profile.age<1||profile.age>120)throw Error('Revisa el nombre de piloto y la edad.');
    const importing=!!legacy&&profileForm.elements.importLocal.checked, save=normalize(importing?legacy:Save.fresh());
    if(importing){save.money=Math.min(20000000,save.money);save.gems=Math.min(100000,save.gems);}
    const uid=auth.currentUser.uid;
    await runTransaction(db,async tx=>{const ref=doc(db,'cloudSaves',uid),current=await tx.get(ref);if(!current.exists())tx.set(ref,{v:1,profile,save,rev:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp()});});
    if(stamp!==generation)return;
    if(importing){try{localStorage.setItem('rr.legacyImported',uid);}catch{}legacy=null;}
    await loadCloud();
  }catch(e){report(e);}finally{e.submitter.disabled=false;}
});
document.getElementById('continue-game').onclick=()=>{if(state.ready&&!state.conflict)panel.close();};
document.getElementById('reconnect').onclick=async()=>{if(state.ready)await flush();else await loadCloud();};
reloadButton.onclick=()=>{state.local=null;loadCloud(true);};
retryButton.onclick=()=>{if(!loading)loadCloud();};
showPass.onchange=()=>{form.elements.password.type=showPass.checked?'text':'password';};   // v0.88: ver lo que se escribe (evita contraseñas mal tecleadas)
keepButton.onclick=()=>keepLocal();
// v0.52: BORRAR LA CUENTA (lo exige Google Play): pide la contraseña otra vez y borra la partida de la nube, lo del online y la cuenta
const delForm=document.getElementById('delete-form'), delOpen=document.getElementById('delete-account');
delOpen.onclick=()=>{const google=auth?.currentUser?.providerData.some(p=>p.providerId==='google.com')&&!auth.currentUser.providerData.some(p=>p.providerId==='password');
  if(google&&window.RR_APP){delForm.hidden=true;say('Tu cuenta es de Google y en la app no se puede confirmar con Google. Cierra sesión, pulsa «¿Olvidaste la contraseña?» para ponerle una contraseña y vuelve aquí, o bórrala desde legendcourt.com/redline-rush/borrar-cuenta.html');return;}
  delForm.hidden=!delForm.hidden;
  delForm.elements.password.hidden=google;delForm.elements.password.required=!google;say(delForm.hidden?'':'Se borrará para siempre tu partida en la nube, tus amigos, tu club y tu cuenta. No se puede deshacer.');};
delForm.addEventListener('submit',async e=>{
  e.preventDefault();const b=e.submitter;b.disabled=true;
  try{
    const user=auth.currentUser;if(!user)throw Error('Primero entra con tu cuenta.');
    const palabra=delForm.elements.confirm.value.trim().toUpperCase();if(palabra!=='BORRAR'&&palabra!==(window.ZA?ZA.L('BORRAR').toUpperCase():'BORRAR'))   // v0.87: vale también la palabra en el idioma del juego
    throw Error('Escribe BORRAR para confirmar.');
    say('Comprobando que eres tú…');
    if(!delForm.elements.password.hidden)await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,delForm.elements.password.value));
    else await reauthenticateWithPopup(user,new GoogleAuthProvider());
    const uid=user.uid;say('Borrando la partida de la nube…');
    await deleteDoc(doc(db,'cloudSaves',uid));
    say('Borrando tus datos del online…');
    const tok=await user.getIdToken(true);
    const r=await fetch('https://api.legendcourt.com/rr/account/delete',{method:'POST',headers:{authorization:'Bearer '+tok,'content-type':'application/json'},body:'{}'}).catch(()=>null);
    if(!r||!r.ok)throw Error('No se pudo borrar lo del online (sin conexión o servidor caído). Tu cuenta sigue; vuelve a intentarlo.');
    say('Borrando la cuenta…');
    await deleteUser(user);
    try{localStorage.removeItem(cacheKey(uid));localStorage.removeItem('rr.save');localStorage.removeItem('rr.legacyImported');}catch{}
    delForm.reset();delForm.hidden=true;say('Tu cuenta y tus datos se han borrado. Puedes jugar sin cuenta o crear otra.');
  }catch(e){if(e.code==='permission-denied')say('Aún no se puede borrar la partida de la nube (reglas de Firebase sin actualizar). No se ha borrado nada.');else report(e);}
  finally{b.disabled=false;delForm.elements.password.value='';}
});
document.getElementById('signout').onclick=async()=>{try{localStorage.removeItem('rr.guest');localStorage.removeItem('rr.cuenta');}catch{}noteSave();await Promise.race([flush(),new Promise(r=>setTimeout(r,5000))]);try{await signOut(auth);}catch(e){report(e);}};
window.addEventListener('online',()=>{if(state.ready)flush();else if(auth?.currentUser)loadCloud();});
window.addEventListener('pagehide',()=>{noteSave();flush();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){resetInput();noteSave();flush();}});
setInterval(()=>{if(state.dirty&&Date.now()-lastAttempt>12000)flush();},2000);
setInterval(()=>{if(state.loadFailed&&!loading&&auth?.currentUser&&Date.now()-lastLoad>20000)loadCloud();},5000);   // v0.88: reintento solo si la partida no cargó
async function boot(){
  if(guestPref())guest();else if(cuentaPref())state.cargando=true;else portada();
  setTimeout(()=>{if(state.cargando&&!auth?.currentUser)portada();},9000); // sin red al empezar: que no se quede esperando
  try{
    const test=window.REDLINE_FIREBASE_TEST, testing=!!test&&['localhost','127.0.0.1'].includes(location.hostname);
    const app=initializeApp(testing?{...config,projectId:test.projectId,apiKey:'fake-api-key',authDomain:test.projectId+'.firebaseapp.com'}:config);auth=getAuth(app);db=getFirestore(app);auth.languageCode='es';
    if(testing){connectAuthEmulator(auth,test.auth,{disableWarnings:true});connectFirestoreEmulator(db,test.host,test.port);}
    await setPersistence(auth,browserLocalPersistence);
    controls.disabled=false;
    onAuthStateChanged(auth,async user=>{
      if(!user&&(state.guest||guestPref())){generation++;guest();return;}
      generation++;loading=false;state={uid:user?.uid||null,profile:null,revision:0,ready:false,conflict:false,dirty:false,json:'',confirmed:'',lastSave:0,loadFailed:false};resetInput();G.save=Save.fresh();Save.write=noteSave;
      if(!user){button.textContent='Cuenta';status('☁ Inicia sesión');say((window.RR_APP?'Entra con tu correo':'Entra con Google o con tu correo')+' para guardar la partida en la nube.');if(panel.open){state.fuera=true;showAccount();}else portada();return;}
      try{localStorage.removeItem('rr.guest');}catch{}
      state.cargando=true;if(panel.open)showAccount('Cargando tu partida…');else say('Cargando tu partida…');await loadCloud();state.cargando=false;
    });
  }catch(e){report(e);}
}
boot();
