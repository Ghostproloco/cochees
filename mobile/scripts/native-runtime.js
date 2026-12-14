// Redline Rush en Android: botón atrás, pausa/vuelta (sonido y guardado) y aviso sin conexión.
import { App } from '@capacitor/app';
import { Network } from '@capacitor/network';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Browser } from '@capacitor/browser';
(function () {
  'use strict';
  // v0.70: puente para el juego: compartir clips/enlaces con las apps del móvil y abrir webs (Discord) fuera de la app
  const b64 = blob => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = ko; r.readAsDataURL(blob); });
  window.RRNative = {
    async shareFile(blob, name, text) {
      const w = await Filesystem.writeFile({ path: name, data: await b64(blob), directory: Directory.Cache });
      await Share.share({ title: 'Redline Rush', text, files: [w.uri], dialogTitle: 'Compartir' });
      return true;
    },
    async shareText(text, url) { await Share.share({ title: 'Redline Rush', text, url, dialogTitle: 'Compartir' }); return true; },
    async openUrl(url) { await Browser.open({ url }); return true; },
  };
  const toast = (t, c) => { try { G.toast(t, c); } catch (e) { /* aún cargando */ } };
  const banner = document.createElement('div'); banner.id = 'android-network'; banner.setAttribute('role', 'status'); banner.hidden = true;
  banner.textContent = 'Sin conexión · Puedes jugar sin cuenta. El online y la nube necesitan internet.'; document.body.append(banner);
  const st = document.createElement('style');
  st.textContent = '#android-network{position:fixed;top:0;left:12%;right:12%;z-index:99999;padding:7px 12px;border-radius:0 0 12px 12px;background:#14273bea;color:#fff;font:12px system-ui;text-align:center;pointer-events:none}';
  document.head.append(st);
  const net = s => { banner.hidden = s.connected; };
  Network.getStatus().then(net).catch(() => {}); Network.addListener('networkStatusChange', net);
  let away = false;
  function background() {
    if (away) return; away = true;
    try { if (G.Race && G.Race.releaseAll) G.Race.releaseAll(); } catch (e) { /* nada */ }
    try { if (window.Snd && Snd.ctx && Snd.ctx.state === 'running') Snd.ctx.suspend(); } catch (e) { /* nada */ }
    try { if (window.AccountCloud && AccountCloud.ready) AccountCloud.flush(); } catch (e) { /* nada */ }
  }
  function foreground() {
    if (!away) return; away = false;
    try { if (window.Snd && Snd.ctx && Snd.ctx.state === 'suspended') Snd.ctx.resume(); } catch (e) { /* nada */ }
  }
  App.addListener('pause', background); App.addListener('resume', foreground);
  App.addListener('appStateChange', s => s.isActive ? foreground() : background());
  document.addEventListener('visibilitychange', () => document.hidden ? background() : foreground());
  // Atrás: cierra la ventana de la cuenta, o pulsa el botón «‹» / SALIR de arriba a la izquierda de la pantalla; en el menú, dos veces para salir
  let last = 0;
  App.addListener('backButton', () => {
    const acc = document.getElementById('account');
    if (acc && acc.open) { if (window.AccountCloud && AccountCloud.ready) acc.close(); else exitTwice(); return; }
    const g = window.G;
    if (g && g.mode !== 'home' && g.ui) {
      const b = g.ui.slice().reverse().find(r => r.x <= 12 && r.y <= 10 && r.w <= 64 && r.h <= 34 && !r.drag && r.go);
      if (b) { b.go(); return; }
      g.mode = 'home'; return;
    }
    exitTwice();
  });
  function exitTwice() {
    const now = Date.now(); if (now - last < 2000) { App.exitApp(); return; }
    last = now; toast('Pulsa atrás otra vez para salir de Redline Rush');
  }
})();
