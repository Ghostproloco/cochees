// Firebase only authenticates the player. All progression runs on the server.
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail, signOut, connectAuthEmulator } from 'firebase/auth';
const G = window.G, panel = document.getElementById('account'), message = document.getElementById('account-message');
const form = document.getElementById('account-form'), profileForm = document.getElementById('profile-form');
const badge = document.getElementById('cloud-status'), accountButton = document.getElementById('account-button');
let auth, socket, retry, sequence = 0, reconnectAttempt = 0, stopping = false, profile = null, lastPacket = 0;
let state = null, savedAt = 0, connected = false, sharedOpened = false, closeWhenReady = false;
for (let age = 1; age <= 120; age++) document.getElementById('pilot-age').add(new Option(age + ' años', age));
const say = text => { message.textContent = text; };
const setStatus = text => { badge.textContent = text; };
const errors = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos.', 'auth/email-already-in-use': 'Ese correo ya tiene una cuenta. Pulsa Entrar.',
  'auth/weak-password': 'Usa una contraseña de al menos 10 caracteres.', 'auth/invalid-email': 'Introduce un correo válido.',
  'auth/popup-closed-by-user': 'Se ha cerrado la ventana de Google.', 'auth/popup-blocked': 'Permite la ventana emergente para entrar con Google.',
  'auth/network-request-failed': 'No hay conexión. Vuelve a intentar.', 'auth/too-many-requests': 'Demasiados intentos. Espera un poco.',
  'auth/unauthorized-domain': 'Este dominio aún no está autorizado en Firebase.', 'auth/operation-not-allowed': 'Este método de acceso aún no está activado en Firebase.',
};
function showError(e) { say(errors[e.code] || e.message || 'No se pudo completar. Vuelve a intentar.'); }
async function api(route, method = 'GET', body) {
  const token = await auth.currentUser.getIdToken();
  const response = await fetch('/api/' + route, { method, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = await response.json(); if (!response.ok) throw Error(data.error || 'No se pudo conectar.'); return data;
}
function send(m) {
  if (!connected || !socket || socket.readyState !== WebSocket.OPEN || panel.open || !state) return;
  socket.send(JSON.stringify({ ...m, mode: state.mode, sequence: ++sequence }));
}
function apply(s) {
  state = s; lastPacket = performance.now(); connected = true;
  G.save = s.save; G.mode = s.mode; G.clock = s.clock; G.backTo = s.backTo;
  for (const [target, value] of [[G.ScreenUI, s.screen], [G.WorkshopUI, s.workshop], [G.Story.ui, s.storyUI], [G.Nave.ui, s.nave]]) {
    for (const k of Object.keys(target)) delete target[k]; Object.assign(target, value);
  }
  G.setRaceView(s.race); G.setLibreView(s.libre); G.toastMsg = s.toast;
  Object.assign(G.Race.input, s.raceInput); Object.assign(G.Libre.input, s.libreInput);
  Snd.setOn(G.save.sound);
  if (s.saved) savedAt = s.savedAt;
  setStatus(s.saved ? '☁ Guardado' : '☁ Guardando…');
  for (const effect of s.effects || []) {
    if (effect.type === 'sound' && ['bang', 'shift', 'cash', 'gem', 'nos', 'pssh', 'splash', 'beep', 'fx'].includes(effect.name)) Snd[effect.name](...effect.args);
    if (effect.type === 'share') {
    const url = location.href.split('#')[0] + '#garaje=' + effect.text.split('#garaje=')[1];
    navigator.clipboard?.writeText(url).then(() => G.toast('Enlace del garaje copiado'), () => window.prompt('Copia el enlace de tu garaje:', url));
    }
  }
  if (closeWhenReady && panel.open && profile) { panel.close(); closeWhenReady = false; }
  if (!sharedOpened && /garaje=/.test(location.hash)) { sharedOpened = true; send({ type: 'visit', code: location.hash.slice(1) }); }
}
async function connect() {
  clearTimeout(retry);
  if (stopping || !auth.currentUser || !profile) return;
  closeWhenReady = true;
  setStatus('☁ Conectando…');
  try {
    const { ticket } = await api('ticket', 'POST');
    if (stopping) return;
    const ws = socket = new WebSocket(`${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}/play`);
    sequence = 0;
    ws.onopen = () => ws.send(JSON.stringify({ type: 'auth', ticket }));
    ws.onmessage = event => {
      if (socket !== ws) return;
      const m = JSON.parse(event.data);
      if (m.type === 'state') { reconnectAttempt = 0; apply(m); }
      else if (m.type === 'profile') { profile = m.profile; G.profile = { name: profile.name }; accountButton.textContent = profile.name; }
      else if (m.type === 'error') { say(m.message); setStatus('☁ ' + m.message); }
    };
    ws.onclose = event => {
      if (socket !== ws) return;
      connected = false;
      if (!stopping) {
        setStatus('☁ Sin conexión · reconectando…');
        if (event.code === 1008) { say('No se pudo abrir la partida. Cierra la sesión del otro dispositivo si está abierta, y pulsa Reconectar.'); showAccount(); }
        else retry = setTimeout(connect, Math.min(15000, 1000 * 2 ** reconnectAttempt++));
      }
    };
    ws.onerror = () => {};
  } catch (e) { showError(e); setStatus('☁ No conectado'); showAccount(); }
}
function showAccount() {
  send({ type: 'blur' });
  if (!panel.open) panel.showModal();
  const signed = !!auth?.currentUser;
  form.hidden = signed; profileForm.hidden = !signed || !!profile;
  document.getElementById('session-actions').hidden = !signed || !profile;
  document.getElementById('signout').hidden = !signed;
}
form.addEventListener('submit', async e => {
  e.preventDefault(); const button = e.submitter;
  if (button) button.disabled = true;
  try {
    say('Conectando…');
    const email = form.elements.email.value.trim(), password = form.elements.password.value;
    if (button?.value === 'register') {
      if (password.length < 10) throw Error('Usa una contraseña de al menos 10 caracteres.');
      await createUserWithEmailAndPassword(auth, email, password);
    } else await signInWithEmailAndPassword(auth, email, password);
    form.elements.password.value = '';
  } catch (e) { showError(e); } finally { if (button) button.disabled = false; }
});
document.getElementById('google-login').onclick = async () => { try { await signInWithPopup(auth, new GoogleAuthProvider()); } catch (e) { showError(e); } };
document.getElementById('reset-password').onclick = async () => {
  try {
    const email = form.elements.email.value.trim(); if (!email) throw Error('Escribe tu correo primero.');
    await sendPasswordResetEmail(auth, email); say('Si hay una cuenta con ese correo, recibirás instrucciones para recuperar el acceso.');
  } catch (e) { showError(e); }
};
profileForm.addEventListener('submit', async e => {
  e.preventDefault(); e.submitter.disabled = true;
  try { profile = (await api('profile', 'POST', { name: profileForm.elements.name.value, age: Number(profileForm.elements.age.value) })).profile; await connect(); }
  catch (e) { showError(e); } finally { e.submitter.disabled = false; }
});
document.getElementById('signout').onclick = async () => {
  stopping = true; clearTimeout(retry); connected = false; socket?.close();
  try { await signOut(auth); } catch (e) { showError(e); }
};
document.getElementById('reconnect').onclick = async () => {
  if (connected) { panel.close(); return; }
  if (!profile && auth.currentUser) { profile = (await api('profile')).profile; showAccount(); }
  await connect();
};
document.getElementById('continue-game').onclick = () => { if (connected) panel.close(); };
accountButton.onclick = showAccount;
panel.addEventListener('cancel', e => { if (!connected) e.preventDefault(); });
window.addEventListener('blur', () => send({ type: 'blur' }));
document.addEventListener('visibilitychange', () => { if (document.hidden) send({ type: 'blur' }); });
// Cloud mode never imports an untrusted localStorage save, including test money.
Save.load = () => (G.save = Save.fresh()); Save.write = () => {}; Save.daily = () => 0;
Save.earn = Save.gemsEarn = () => {};
window.Cloud = {
  get ready() { return connected && performance.now() - lastPacket < 3000 && !panel.open; },
  get savedAt() { return savedAt; }, send,
  renderAudio() {
    const R = state?.mode === 'race' ? G.Race.R : state?.mode === 'libre' ? G.Libre.R : null;
    if (!R) { Snd.engine('me', 0, false, 0, false); Snd.engine('rv', 0, false, 0, false); Snd.rain(0); return; }
    const m = R.me, id = G.save.cur, up = Save.car().up;
    Snd.voice('me', Cars.sndOf(id, up), m.car.maxBoost > 0);
    Snd.engine('me', m.rpm, m.throttle, m.boost, true, 1);
    Snd.screech(m.spin ? 0.6 : 0); Snd.rain(Scenes.get(R.map).rain || 0);
  },
};
setInterval(() => { if (connected && performance.now() - lastPacket > 5000) { connected = false; socket?.close(); setStatus('☁ Conexión interrumpida'); } }, 1000);
async function boot() {
  showAccount();
  try {
    const response = await fetch('/api/config'); const config = await response.json();
    if (!config.configured) throw Error('El guardado en la nube está pendiente de activar. Configura Firebase y el servidor siguiendo FIREBASE.md.');
    auth = getAuth(initializeApp(config.firebase));
    if (config.authEmulator) connectAuthEmulator(auth, config.authEmulator, { disableWarnings: true });
    document.getElementById('auth-controls').disabled = false;
    onAuthStateChanged(auth, async user => {
      connected = false; profile = null; state = null; socket?.close(); stopping = !user;
      if (!user) { accountButton.textContent = 'Mi cuenta'; setStatus('☁ Inicia sesión'); showAccount(); say('Crea tu cuenta para guardar tus coches, dinero y avances.'); return; }
      stopping = false;
      try { profile = (await api('profile')).profile; showAccount(); say(profile ? 'Cargando tu partida…' : 'Elige tu nombre de piloto y tu edad. No necesitas usar tu nombre real.'); if (profile) await connect(); }
      catch (e) { showError(e); showAccount(); }
    });
  } catch (e) { showError(e); setStatus('☁ Pendiente de activar'); }
}
boot();
