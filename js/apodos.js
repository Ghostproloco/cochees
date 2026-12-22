// v2.0 · FILTRO DE APODOS: ni insultos, ni teléfonos, ni webs. Lo usan los piques por enlace, la clasificación y la peña.
// Es una red gruesa (ningún filtro es perfecto): por eso además se puede bloquear y denunciar. Sirve en el navegador y en Node.
(function (root) {
  'use strict';
  // las listas van giradas 13 letras: que no se lean de un vistazo ni entren en las traducciones
  const lee = t => t.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97)).split('.');
  // «dentro»: malas aunque vayan pegadas a otras letras. «sola»: solo si es una palabra entera («puta» está dentro de «diputado»)
  const DENTRO = lee('uvwbchgn.uvwbqrchgn.chgnznqer.tvyvcbyyn.znevpba.znevxba.fhoabezny.craqrwb.znycnevq.tbabeern.uqchgn.sbyyne.znznqn.fbcyncbyyn.pbzrzvreqn.puhcncbyyn.ivbynqbe.crqrenfg.crqbsvy.uvgyre.rfinfgvpn.shpx.zbgures.avttre.avttn.snttbg.ovgpu.nffubyr.chffl.juber.phag.fyhg.cbea.chgnva.raphyre.pbaaneq.fnybcr.raphyr.avdhre.obhtabhy.sqc.ongneq.uherafbua.nefpuybpu.fpuynzcr.sbgmr.jvpufre.zvfftroheg.fpujhpugry.inssnaphy.fgebam.chggna.pnmmb.pbtyvba.sebpvb.artebqrzvreqn.svyubqnchgn.pnenyub.ohprgn.neebzonqb.sbqre.zreqn.zvreqn.baylsnaf.kivqrbf.fhvpvq.xvyylbhef.xlf69.ergneqrq.pbapunghznqer.pbapunghzner.pbapunqrghznqer.puhcnzr.puhcnzryn.sbyynzr.pbzrcbyyn.fvrturvy.xoeba.ghchgn.rerfchgn.artengn.fvqbfb.ivbynegr.ivbynzr.urvyuvgyre.juvgrcbjre.chgvgn.chgnmb.pnoebanmb.pbwbarf.zbatbyvpb.zbatbyb.phyvnb.znznuhrib.znznthrib.fvatnb');
  const SOLA = lee('chgn.chgb.chgnf.chgbf.cbyyn.cbyynf.wbqre.iretn.iretnf.phyb.phybf.grgnf.crar.crarf.mbeen.mbeenf.uqc.cgz.pnoeba.pnoeban.pnoebarf.frkb.frkl.frk.nany.encr.qvpx.pbpx.phz.gvgf.cravf.intvan.snt.fhqnpn.anmv.anmvf.encvfg.encvfgn.avdhr.ivnqb.artengn.chgr.cq.ovgr.pbhvyyr.punggr.thrhyr.ahggr.svpxra.uher.gvggra.fpujnam.cbepb.svtn.zvapuvn.kbgn.cvebpn.cbeeb.urebvan.pbpnvan.xxx.1488.gebvn.zngngr.zbebf.fvqbfn.fvrt.urvy.erchgn.erchgnf');
  const llano = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const leet = s => s.replace(/0/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/4|@/g, 'a').replace(/5|\$/g, 's').replace(/7/g, 't').replace(/8/g, 'b');
  const uno = s => s.replace(/(.)\1+/g, '$1'), tres = s => s.replace(/(.)\1{2,}/g, '$1'); // «puuuta» = «puta»
  const limpio = (t, n) => String(t || '').normalize('NFC').replace(/[^\p{L}\p{N} _.\-!]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n || 16);
  const SU = new Set(SOLA);
  function ok(t) {
    const s = llano(t); if (/co\u00f1o/i.test(String(t).normalize('NFC'))) return false; if (!/[\p{L}\p{N}]/u.test(s)) return false;
    if (s.replace(/\D/g, '').length >= 6) return false; // teléfonos y fechas de nacimiento
    if (/(insta|snap|tiktok|whats?app|telegram|discord)$/.test(s.replace(/[^a-z]/g, '')) && s.length > 6) return false; // «anasnap»
    if (/www|https?|\.(com|net|org|es|mx|ar|co|io|gg|me|tv|fr|de|it|br|pt|xyz|app|link|ru)\b|\b(whats|wasap|wsp|insta|telegram|tiktok|snap|discord|ig)\b/.test(s.replace(/_/g, ' '))) return false;
    if (/^(el |la )?(admin|administra|modera|soporte|support)|zona ?azul|ricjuram/.test(s)) return false; // nadie se hace pasar por el juego
    const j = leet(s).replace(/[^\p{L}\p{N}]/gu, ''), ju = [j, uno(j), tres(j)]; if (DENTRO.some(w => ju.some(q => q.includes(w)))) return false;
    for (const q of [s, leet(s), s.replace(/\d+/g, ' '), leet(s.replace(/(^|[^\p{L}\p{N}])\d+|\d+(?=$|[^\p{L}\p{N}])/gu, '$1 '))]) { const p = q.split(/[^\p{L}\p{N}]+/u).filter(Boolean); if (p.some( // también «puta69» y «69puta»
      w => SU.has(w) || SU.has(uno(w)) || SU.has(tres(w)))) return false;
      if (p.length > 2 && p.every(w => w.length === 1) && SU.has(p.join(''))) return false; } // «p u t a»
    return true;
  }
  const API = { ok, limpio };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; if (root.G || root.document) (root.G = root.G || {}).Apodos = API;
})(typeof window !== 'undefined' ? window : globalThis);
