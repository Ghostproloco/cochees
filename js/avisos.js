// v0.79: AVISOS (solo en la app de Android). Notificaciones LOCALES: las programa el propio móvil, sin servidor y sin datos.
// - Premio diario listo (y la racha que se pierde si no entras).
// - Si llevas días sin jugar: la banda del 4 contra 4 o el rival que te toca te reta.
// Antes de que Android pregunte, el juego explica para qué son (una sola vez, tras un par de carreras) y deja decir que no.
// El interruptor está en AJUSTES. La app (mobile/scripts/native-runtime.js) llama a plan() al salir del juego.
(function (root) {
  'use strict';
  const G = root.G;
  const at = (days, h, m) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, m || 0, 0, 0); return d; };
  const A = G.Avisos = {
    can: () => !!(root.RRNative && root.RRNative.notif),
    enabled: () => !!(G.save && G.save.avisos === true),
    // Lista de avisos a programar ahora (ids fijos: cada vez se borran los anteriores y se ponen estos)
    plan() {
      const s = G.save; if (!s) return [];
      const L = [], now = new Date(), today = root.Save ? Save.dayOf(Date.now()) : '', D = s.daily || {};
      // 1) premio diario (calendario de 7 días): si ya entraste hoy, mañana a las 11 con el premio que toca;
      //    si ayer entraste y hoy no, esta tarde (v2.0: si no entras no se pierde nada, el calendario se queda donde estaba)
      const C = G.Cal, day = k => C && C.DIAS[k] ? '🎁 Día ' + (k + 1) + ' del premio diario: +' + C.txt(C.DIAS[k]) : '🎁 Tu premio diario está listo';
      const yest = root.Save ? Save.dayOf(Date.now() - 864e5) : '';
      if (D.day === today) { const k = (D.streak | 0) % 7; L.push({ id: 7901, at: at(1, 11, 7), title: day(k), body: k === 6 ? '¡Hoy toca el gordo! Entra a por él.' : 'Ya lo tienes listo. ¡Entra a por él!' }); }
      else if (D.day === yest && now.getHours() < 19) { const k = (D.streak | 0) % 7; L.push({ id: 7901, at: at(0, 19, 3), title: '🔥 Hoy toca el día ' + (k + 1) + ' del premio', body: 'Ya lo tienes listo. ¡Entra a por él!' }); }
      else L.push({ id: 7901, at: at(1, 11, 7), title: day((D.streak | 0) % 7), body: 'Diamantes y dinero gratis cada día en Zona Azul.' });
      // 2) si no vuelves en 2 y 5 días: retos
      const M = root.Motos, md = M && M.data && M.data(), bn = M && M.BANDAS, lv = md ? md.banda | 0 : 0;
      const reto = bn && md && md.own && Object.keys(md.own).length && lv < bn.length
        ? ['👥 ' + bn[lv].n + ' te reta', 'Un 4 contra 4 de ¼ de milla con tu peña. Premio: ' + bn[lv].premio + ' €.']
        : ['🏁 Tu próximo rival te espera', 'Gana la carrera y llévate el premio. ¿Te atreves?'];
      L.push({ id: 7902, at: at(2, 18, 33), title: reto[0], body: reto[1] });
      L.push({ id: 7903, at: at(5, 18, 47), title: '🏍 Tu moto te echa de menos', body: 'Caballitos a matrícula, chispas y la ciudad abierta. ¡Vuelve al barrio!' });
      return L.filter(n => n.at > now);
    },
    // Activar: primero el permiso de Android; si lo niega, queda apagado
    async turnOn() {
      if (!A.can()) return false;
      let ok = false; try { ok = await root.RRNative.notif.ask(); } catch (e) { ok = false; }
      G.save.avisos = ok; root.Save && Save.write();
      G.toast && G.toast(ok ? '🔔 Avisos activados' : '🔕 Sin permiso: actívalos en Ajustes de Android › Apps › Zona Azul', ok ? G.COL.GREEN : '#ffb347');
      return ok;
    },
    turnOff() { G.save.avisos = false; root.Save && Save.write(); try { root.RRNative.notif.clear(); } catch (e) { /* nada */ } G.toast && G.toast('🔕 Avisos desactivados', G.COL.MUTED); },
    button(x, y, w, h, f) { // para AJUSTES (solo en la app)
      if (!A.can()) return false;
      const on = A.enabled(); G.button(x, y, w, h, on ? '🔔 AVISOS: SÍ' : '🔕 AVISOS: NO', on ? 'on' : 'ghost', () => { on ? A.turnOff() : A.turnOn(); }, f || 11);
      return true;
    },
  };
  // Cartel previo (una vez): tras 2 carreras, al volver al menú
  const home = G.screens.home;
  if (home) G.screens.home = function () {
    home.apply(this, arguments);
    const s = G.save; if (!A.can() || !s || s.avisos !== undefined || s.avisosAsk || ((s.stats || {}).races | 0) < 2 || G.clock - (G.modeAt || 0) < 1.2) return;
    const c = G.ctx, W = G.W, H = G.H;
    if (G.ui.some(u => !u.x && !u.y && u.w >= W && u.h >= H)) return; // ya hay otra ventana encima (bienvenida, novedades…): espera
    c.fillStyle = 'rgba(3,6,10,.72)'; c.fillRect(0, 0, W, H); G.hit(0, 0, W, H, () => {});
    G.panel(150, 70, 340, 214);
    G.text('🔔', W / 2, 112, 30, '#fff', 'center', 900);
    G.text('¿TE AVISAMOS?', W / 2, 140, 20, G.COL.GOLD, 'center', 900, true);
    G.wrap('Un aviso cuando tengas el premio diario listo o una banda te rete en el 4 contra 4. Nada de publicidad, y lo puedes quitar en Ajustes.', W / 2, 162, 300, 12, '#ffffff', 15, 'center', 700);
    const done = () => { s.avisosAsk = 1; root.Save && Save.write(); };
    G.button(172, 232, 140, 38, 'AHORA NO', 'ghost', () => { done(); s.avisos = false; Save.write(); }, 14);
    G.button(328, 232, 140, 38, 'SÍ, AVÍSAME', 'primary', () => { done(); A.turnOn(); }, 14);
  };
})(window);
