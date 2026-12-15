// Zona Azul (antes Redline Rush) en Android: botón atrás, pausa/vuelta (sonido y guardado), aviso sin conexión y avisos locales (v0.79).
import { App } from '@capacitor/app';
import { Network } from '@capacitor/network';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Browser } from '@capacitor/browser';
import { LocalNotifications } from '@capacitor/local-notifications';
(function () {
  'use strict';
  // v0.70: puente para el juego: compartir clips/enlaces con las apps del móvil y abrir webs (Discord) fuera de la app
  const b64 = blob => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = ko; r.readAsDataURL(blob); });
  window.RRNative = {
    async shareFile(blob, name, text) {
      const w = await Filesystem.writeFile({ path: name, data: await b64(blob), directory: Directory.Cache });
      await Share.share({ title: 'Zona Azul', text, files: [w.uri], dialogTitle: 'Compartir' });
      return true;
    },
    async shareText(text, url) { await Share.share({ title: 'Zona Azul', text, url, dialogTitle: 'Compartir' }); return true; },
    async openUrl(url) { await Browser.open({ url }); return true; },
    // v0.79: avisos locales (premio diario, retos). Sin alarmas exactas: Android los entrega con unos minutos de margen.
    notif: {
      IDS: [7901, 7902, 7903],
      async state() { const p = await LocalNotifications.checkPermissions(); return p.display; },
      async ask() { let p = await LocalNotifications.checkPermissions(); if (p.display !== 'granted') p = await LocalNotifications.requestPermissions(); return p.display === 'granted'; },
      async clear() { await LocalNotifications.cancel({ notifications: this.IDS.map(id => ({ id })) }); },
      async plan(list) {
        await this.clear();
        if (!list || !list.length || (await this.state()) !== 'granted') return 0;
        await LocalNotifications.schedule({ notifications: list.map(n => ({ id: n.id, title: n.title, body: n.body, channelId: 'avisos', smallIcon: 'ic_stat_rr', iconColor: '#FF7A2F',
          isExactNotification: false, schedule: { at: n.at, allowWhileIdle: true } })) });
        return list.length;
      },
      async pending() { return (await LocalNotifications.getPending()).notifications.length; },
      async show(title, body) { // aviso inmediato (la prueba del emulador lo usa para ver el icono y el texto)
        await LocalNotifications.schedule({ notifications: [{ id: 7909, title, body, channelId: 'avisos', smallIcon: 'ic_stat_rr', iconColor: '#FF7A2F', isExactNotification: false }] });
        return true;
      },
    },
  };
  LocalNotifications.createChannel({ id: 'avisos', name: 'Avisos del juego', description: 'Premio diario y retos', importance: 3, visibility: 1, vibration: true }).catch(() => {});
  // al salir del juego se programan los avisos (y al entrar se quitan los que ya no tocan: se vuelven a poner al salir)
  const plan = () => { try { const A = window.G && G.Avisos; if (A && A.enabled()) window.RRNative.notif.plan(A.plan()).catch(() => {}); } catch (e) { /* nada */ } };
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
    plan();
  }
  function foreground() {
    if (!away) return; away = false;
    try { if (window.Snd && Snd.ctx && Snd.ctx.state === 'suspended') Snd.ctx.resume(); } catch (e) { /* nada */ }
    try { if (window.G && G.Avisos && G.Avisos.enabled()) window.RRNative.notif.clear().catch(() => {}); } catch (e) { /* nada */ }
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
    last = now; toast('Pulsa atrás otra vez para salir de Zona Azul');
  }
})();
