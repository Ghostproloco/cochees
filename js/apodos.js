// v2.0 · FILTRO DE APODOS: ni insultos, ni teléfonos, ni webs. Lo usan los piques por enlace, la clasificación y la peña.
// Es una red gruesa (ningún filtro es perfecto): por eso además se puede bloquear y denunciar. Sirve en el navegador y en Node.
(function (root) {
  'use strict';
  // las listas van giradas 13 letras: que no se lean de un vistazo ni entren en las traducciones
  const lee = t => t.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97)).split('.');
  // «dentro»: malas aunque vayan pegadas a otras letras. «sola»: solo si es una palabra entera («puta» está dentro de «diputado»)
  const DENTRO = lee('uvwbchgn.uvwbqrchgn.chgnznqer.tvyvcbyyn.znevpba.znevxba.fhoabezny.craqrwb.znycnevq.tbabeern.uqchgn.sbyyne.znznqn.fbcyncbyyn.pbzrzvreqn.puhcncbyyn.ivbynqbe.crqrenfg.crqbsvy.uvgyre.rfinfgvpn.shpx.zbgures.avttre.avttn.snttbg.ovgpu.nffubyr.chffl.juber.phag.fyhg.cbea.chgnva.raphyre.pbaaneq.fnybcr.raphyr.avdhre.obhtabhy.sqc.ongneq.uherafbua.nefpuybpu.fpuynzcr.sbgmr.jvpufre.zvfftroheg.fpujhpugry.inssnaphy.fgebam.chggna.pnmmb.pbtyvba.sebpvb.artebqrzvreqn.svyubqnchgn.pnenyub.ohprgn.neebzonqb.sbqre.zreqn.zvreqn.baylsnaf.kivqrbf.fhvpvq.xvyylbhef.xlf69.ergneqrq.pbapunghznqer.pbapunghzner.pbapunqrghznqer.puhcnzr.puhcnzryn.sbyynzr.pbzrcbyyn.fvrturvy.xoeba.ghchgn.rerfchgn.artengn.fvqbfb.ivbynegr.ivbynzr.urvyuvgyre.juvgrcbjre.chgvgn.chgnmb.pnoebanmb.pbwbarf.zbatbyvpb.zbatbyb.phyvnb.znznuhrib.znznthrib.fvatnb');
  const SOLA = lee('chgn.chgb.chgnf.chgbf.cbyyn.cbyynf.wbqre.iretn.iretnf.phyb.phybf.grgnf.crar.crarf.mbeen.mbeenf.uqc.cgz.pnoeba.pnoeban.pnoebarf.frkb.frkl.frk.nany.encr.qvpx.pbpx.phz.gvgf.cravf.intvan.snt.fhqnpn.anmv.anmvf.encvfg.encvfgn.avdhr.ivnqb.artengn.chgr.cq.ovgr.pbhvyyr.punggr.thrhyr.ahggr.svpxra.uher.gvggra.fpujnam.cbepb.svtn.zvapuvn.kbgn.cvebpn.cbeeb.urebvan.pbpnvan.xxx.1488.gebvn.zngngr.zbebf.fvqbfn.fvrt.urvy.erchgn.erchgnf');
  // letras de otros alfabetos que se ven como las nuestras, cifras anchas o árabes y signos invisibles: se pasan a lo que parecen
  const GEM = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', і: 'i', ї: 'i', к: 'k', м: 'm', т: 't', в: 'b', н: 'h', ѕ: 's', ј: 'j', α: 'a', β: 'b', ε: 'e', ι: 'i', κ: 'k', ν: 'v', ο: 'o', ρ: 'p', τ: 't', υ: 'u', χ: 'x', ı: 'i', ł: 'l', ø: 'o', đ: 'd' };
  const cifra = c => { let z = c.codePointAt(0); const v = z; while (/\p{Nd}/u.test(String.fromCodePoint(z - 1)) && v - z < 9) z--; return String((v - z) % 10); };
  const llano = s => String(s || '').normalize('NFKC').replace(/\p{Cf}/gu, '').replace(/(?![0-9])\p{Nd}/gu, cifra).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\x00-\x7f]/g, c => GEM[c] || c);
  const leet = s => s.replace(/0/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/4|@/g, 'a').replace(/5|\$/g, 's').replace(/7/g, 't').replace(/8/g, 'b');
  const uno = s => s.replace(/(.)\1+/g, '$1'), tres = s => s.replace(/(.)\1{2,}/g, '$1'); // «puuuta» = «puta»
  const limpio = (t, n) => String(t || '').normalize('NFC').replace(/[^\p{L}\p{N} _.\-!]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n || 16);
  const SU = new Set(SOLA);
  function ok(t) {
    const s = llano(t); if (/co\u00f1o/i.test(String(t).normalize('NFC'))) return false; if (!/[\p{L}\p{N}]/u.test(s)) return false;
    if (s.replace(/\D/g, '').length >= 6) return false; // teléfonos y fechas de nacimiento
    if (/(insta|snap|tiktok|whats?app|telegram|discord)$/.test(s.replace(/[^a-z]/g, '')) && s.length > 6) return false; // «anasnap»
    if (/www|https?|\.(com|net|org|es|mx|ar|co|io|gg|me|tv|fr|de|it|br|pt|xyz|app|link|ru)\b|\b(whats|wasap|wsp|insta|telegram|tiktok|snap|discord)\b|\big\b(?=.*[\p{L}\p{N}])/u.test(s.replace(/_/g, ' ')) || /[_.]ig$/.test(s)) return false;
    if (/^(el |la )?(admin|administra|modera|soporte|support)|zona ?azul|ricjuram/.test(s)) return false; // nadie se hace pasar por el juego
    // palabra por palabra: «Rosa López» o «Mari Conchi» no son nada malo aunque al pegarlas lo parezca. Pegado entero, solo si es justo la palabra, si va letra a letra o si la palabra es larga
    const vale = t => [t, uno(t), tres(t)], pega = t => leet(t).replace(/[^\p{L}\p{N}]/gu, ''), T = s.split(/\s+/).map(pega).filter(Boolean), J = vale(pega(s)), suelto = T.some(w => w.length === 1) && T.every(w => w.length < 3);
    if (DENTRO.some(w => T.some(t => vale(t).some(q => q.includes(w))) || J.some(q => q === w || ((suelto || w.length > 8) && q.includes(w))))) return false;
    for (const q of [s, leet(s), s.replace(/\d+/g, ' '), leet(s.replace(/(^|[^\p{L}\p{N}])\d+|\d+(?=$|[^\p{L}\p{N}])/gu, '$1 '))]) { const p = q.split(/[^\p{L}\p{N}]+/u).filter(Boolean), solas = p.every(w => w.length === 1), mala = t => SU.has(t) && (solas || t !== 'anal'); // también «puta69» y «69puta»; «Ana L» sí vale
      if (p.some(w => SU.has(w) || SU.has(uno(w)) || SU.has(tres(w)))) return false;
      if (p.length > 1 && p.every(w => w.length < 4) && mala(p.join(''))) return false; // «p u t a», «ver ga»
      for (let i = 1; i < p.length; i++) if (Math.min(p[i].length, p[i - 1].length) < 3 && mala(p[i - 1] + p[i])) return false; } // «p uta», «pu.ta»
    return true;
  }
  const API = { ok, limpio };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; if (root.G || root.document) (root.G = root.G || {}).Apodos = API;
})(typeof window !== 'undefined' ? window : globalThis);
