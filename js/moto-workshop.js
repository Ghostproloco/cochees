// Catálogo táctil y configuraciones completas: previsualización, coste exacto y cobro único.
(function(root){
 'use strict';const G=root.G;
 const words={
 owned:['EN TU GARAJE','IN YOUR GARAGE','IN DEINER GARAGE','NA SUA GARAGEM','DANS TON GARAGE','NEL TUO GARAGE'],
 desc_brisa:['Clásica de chapa redonda: suave, ligera y hecha para personalizar.','Rounded classic scooter: smooth, light and ready to customize.','Klassischer Roller: sanft, leicht und bereit für deinen Stil.','Scooter clássica: suave, leve e pronta para personalizar.','Scooter classique : souple, léger et personnalisable.','Scooter classico: fluido, leggero e personalizzabile.'],
 desc_pulga:['Pit bike compacta: poco peso, mucho recorrido y diversión en las rampas.','Compact pit bike: low weight, long suspension travel and ramp fun.','Kompakte Pitbike: leicht, viel Federweg und Spaß auf Rampen.','Pit bike compacta: leve, com boa suspensão e diversão nas rampas.','Pit bike compacte : légère, bonnes suspensions et plaisir sur les rampes.','Pit bike compatta: leggera, sospensioni lunghe e divertimento sulle rampe.'],
 desc_fenix:['Dos tiempos de calle: patada arriba y chasis ligero.','Street two-stroke: strong high revs and a light chassis.','Straßen-Zweitakter: kräftig obenherum, leichtes Fahrwerk.','Dois tempos de rua: força em alta e chassi leve.','Deux-temps de route : du répondant en haut et un châssis léger.','Due tempi stradale: spinta agli alti e telaio leggero.'],
 backflip:['MORTAL ATRÁS','BACKFLIP','RÜCKWÄRTSSALTO','MORTAL PARA TRÁS','SALTO ARRIÈRE','SALTO INDIETRO'],
 frontflip:['MORTAL ADELANTE','FRONTFLIP','VORWÄRTSSALTO','MORTAL PARA FRENTE','SALTO AVANT','SALTO AVANTI'],
 cabModes:['5 modos','5 modes','5 Modi','5 modos','5 modes','5 modalità'],
 catalog:['CATÁLOGO','CATALOG','KATALOG','CATÁLOGO','CATALOGUE','CATALOGO'],builds:['CONFIGURACIONES','BUILDS','KONFIGURATIONEN','CONFIGURAÇÕES','CONFIGURATIONS','CONFIGURAZIONI'],
 all:['TODAS','ALL','ALLE','TODAS','TOUTES','TUTTE'],fresh:['NUEVAS','NEW','NEU','NOVAS','NOUVELLES','NUOVE'],scooter:['SCOOTER','SCOOTER','ROLLER','SCOOTER','SCOOTER','SCOOTER'],geared:['MARCHAS','GEARED','SCHALTUNG','MARCHAS','VITESSES','MARCE'],
 calle:['CALLE','STREET','STRASSE','RUA','ROUTE','STRADA'],cab:['CABALLITOS','WHEELIES','WHEELIES','GRAU','WHEELINGS','IMPENNATE'],salto:['SALTOS','JUMPS','SPRÜNGE','SALTOS','SAUTS','SALTI'],
 apply:['APLICAR','APPLY','ANWENDEN','APLICAR','APPLIQUER','APPLICA'],installed:['YA MONTADA','INSTALLED','MONTIERT','INSTALADA','INSTALLÉE','INSTALLATA'],preview:['ANTES → DESPUÉS','BEFORE → AFTER','VORHER → NACHHER','ANTES → DEPOIS','AVANT → APRÈS','PRIMA → DOPO'],
 notice:['Cambia pintura y vinilo. Conserva tus mejoras superiores.','Changes paint and vinyl. Keeps your higher upgrades.','Ändert Lack und Dekor. Bessere Teile bleiben erhalten.','Muda pintura e adesivo. Mantém melhorias superiores.','Change peinture et déco. Garde tes meilleures pièces.','Cambia vernice e adesivo. Mantiene migliorie superiori.'],
 cost:['Coste total','Total cost','Gesamtkosten','Custo total','Coût total','Costo totale'],missing:['Te falta dinero','Not enough money','Zu wenig Geld','Dinheiro insuficiente','Fonds insuffisants','Denaro insufficiente'],
 suave:['SUAVE','SMOOTH','RUHIG','SUAVE','SOUPLE','FLUIDO'],racing:['RACING','RACING','RACING','RACING','RACING','RACING'],libre:['LIBRE','FREESTYLE','FREESTYLE','LIVRE','LIBRE','LIBERO'],
 recorded:['GRABADO','RECORDED','AUFNAHME','GRAVADO','ENREGISTRÉ','REGISTRATO'],generated:['GENERADO','GENERATED','GENERIERT','GERADO','GÉNÉRÉ','GENERATO'],
 ramp:['RAMPA','RAMP','RAMPE','RAMPA','RAMPE','RAMPA'],landing:['RECEPCIÓN','LANDING','LANDUNG','RECEPÇÃO','RÉCEPTION','ATTERRAGGIO'],align:['ALINEA PARA CAER','ALIGN TO LAND','ZUR LANDUNG AUSRICHTEN','ALINHE PARA POUSAR','ALIGNE POUR ATTERRIR','ALLINEA PER ATTERRARE'],
 patio:['PATIO DE SALTOS','JUMP YARD','SPRUNGPLATZ','PÁTIO DE SALTOS','COUR DES SAUTS','PIAZZA DEI SALTI'],practice:['Entrena aquí desde el principio','Practice here from the start','Von Anfang an hier üben','Treine aqui desde o início','Entraîne-toi ici dès le début','Allenati qui fin dall’inizio']
 };
 const tx=k=>words[k][({es:0,en:1,de:2,pt:3,fr:4,it:5})[(root.ZA&&ZA.lang||'es').split('-')[0]]??1];
 const builds={calle:{up:{escape:1,carbu:1,vari:1},st:{c1:'#2379e8',c2:'#f4f4f6',vinilo:'rayas',llanta:'#e7edf5',riding:0}},cab:{up:{susp:2,gomas:2,vari:2},st:{c1:'#ff7a1a',c2:'#181b23',vinilo:'rayo',llanta:'#ff7a1a',riding:2}},salto:{up:{susp:3,gomas:2,vari:1},st:{c1:'#f4f4f6',c2:'#1cad71',vinilo:'cuadros',llanta:'#1cad71',riding:1}}};
 const ui={filter:'fresh',page:0,build:'calle'};
 function plan(key){
  const M=root.Motos,d=M.data(),id=d.cur,own=d.own[id],B=builds[key];if(!own||!B)return null;
  const up={...own.up},st={...own.st,...B.st},changed=[];let price=own.builds&&own.builds[key]?0:300;
  for(const [k,target]of Object.entries(B.up)){const old=up[k]||0;for(let l=old;l<target;l++)price+=M.upPrice(id,k,l);up[k]=Math.max(old,target);if(up[k]>old)changed.push(k);}
  st.vins=Array.from(new Set([...(own.st&&own.st.vins||[]),st.vinilo]));
  return {id,own,up,st,price,changed,before:M.spec(id,own.up),after:M.spec(id,up),key};
 }
 function apply(key){const p=plan(key);if(!p||!Save.spend(p.price))return false;p.own.up=p.up;p.own.st=p.st;(p.own.builds||(p.own.builds={}))[key]=1;if(G.Ropero&&G.Ropero.on)G.Ropero.limpia(root.Motos.data());Save.write();Snd.click();G.toast(tx('installed'),G.COL.GREEN);return true;}
 function open(){G.mode='motoBuilds';Snd.click();}function catalog(){G.mode='motoCatalog';Snd.click();}
 G.screens.motoBuilds=()=>{
  const c=G.ctx,M=root.Motos,p=plan(ui.build);if(!p){G.mode='motos';return;}
  c.fillStyle='#101a27';c.fillRect(0,0,640,360);const bg=Scenes.img('taller3d');if(bg)c.drawImage(bg,0,42,324,318);
  c.fillStyle='rgba(4,9,16,.55)';c.fillRect(0,42,324,318);G.header(tx('builds'),()=>{G.mode='motoTaller';Snd.click();});
  G.textFit(M.fullName(p.id),18,70,19,290,'#fff','left',900,true);
  const mt=root.MOTOMETA[M.MOTOS[p.id].imgs[p.own.col||0]],s=Math.min(.38,250/mt.w),wb=(mt.f[0]-mt.r[0])*s;
  G.Moto.drawBike(c,M.MOTOS[p.id].imgs[p.own.col||0],160-wb/2,258,0,s,{st:p.st,esc:p.up.escape||0,lean:Math.sin(G.clock*1.7)*.025});
  G.textFit(tx('preview'),160,302,12,290,'#77d8ff','center',900);
  G.textFit(tx('notice'),160,326,10,290,'#c7d1df','center',700);
  G.panel(330,50,298,298,.96);
  Object.keys(builds).forEach((k,i)=>G.button(340+i*92,62,86,35,tx(k),ui.build===k?'green':'ghost',()=>{ui.build=k;Snd.click();},10));
  const rows=[['CV',G.fmt(p.before.cv,1),G.fmt(p.after.cv,1)],['km/h',Math.round(p.before.vtop*3.6),Math.round(p.after.vtop*3.6)],['SUSP',Math.round(p.before.susp*100)+'%',Math.round(p.after.susp*100)+'%']];
  rows.forEach(([label,a,b],i)=>{const y=126+i*37;G.text(label,346,y,12,'#b1c1d4','left',800);G.text(String(a)+' → '+b,610,y,19,'#fff','right',900);});
  G.textFit(tx('cost'),346,245,12,270,'#b1c1d4','left',800);G.text(G.money(p.price),610,245,20,'#ffd36b','right',900);
  G.button(342,266,274,42,tx('apply')+' · '+G.money(p.price),G.save.money>=p.price?'primary':'off',()=>apply(ui.build),13);
  if(G.save.money<p.price)G.textFit(tx('missing'),480,329,11,266,'#ff8b94','center',800);
 };
 G.screens.motoCatalog=()=>{
  const c=G.ctx,M=root.Motos,d=M.data();c.fillStyle='#101a27';c.fillRect(0,0,640,360);G.header(tx('catalog'),()=>{G.mode='motos';Snd.click();});
  ['all','fresh','scooter','geared'].forEach((k,i)=>G.button(14+i*154,50,146,29,tx(k),ui.filter===k?'green':'ghost',()=>{ui.filter=k;ui.page=0;Snd.click();},11));
  const ids=M.IDS.filter(id=>ui.filter==='all'||ui.filter==='fresh'&&['brisa','pulga','fenix'].includes(id)||ui.filter==='scooter'&&M.MOTOS[id].tipo==='scooter'||ui.filter==='geared'&&M.MOTOS[id].tipo==='marchas');
  const pages=Math.max(1,Math.ceil(ids.length/6));ui.page=Math.max(0,Math.min(pages-1,ui.page));
  ids.slice(ui.page*6,ui.page*6+6).forEach((id,i)=>{
   const x=14+(i%3)*207,y=87+Math.floor(i/3)*121,B=M.MOTOS[id],own=d.own[id],key=B.imgs[own&&own.col||0],mt=root.MOTOMETA[key];
   const fresh=ui.filter==='fresh',h=fresh?230:112; G.panel(x,y,198,h,.95);G.textFit(M.fullName(id),x+10,y+17,12,178,'#fff','left',900);
   const s=Math.min(ui.filter==='fresh'?.36:.23,(ui.filter==='fresh'?175:147)/mt.w),wb=(mt.f[0]-mt.r[0])*s;
   G.Moto.drawBike(c,key,x+96-wb/2,y+(fresh?181:88),0,s,{st:own&&own.st,noRider:true,esc:own&&own.up.escape||0});
   if(fresh) G.textFit(G.L(B.tipo==='scooter'?'Automática':'6 marchas')+' · '+G.fmt(B.cv,1)+' CV',x+10,y+38,10,178,'#acbdce','left',700);
   G.textFit(own?'✓ '+(d.cur===id?G.L('LA LLEVAS'):tx('owned')):G.money(B.price),x+188,y+h-9,10,178,own?'#7dffb0':'#ffd36b','right',800);
   G.hit(x,y,198,h,()=>M.view(id));
  });
  G.button(14,334,70,22,'‹','ghost',()=>{ui.page=(ui.page+pages-1)%pages;},16);G.button(556,334,70,22,'›','ghost',()=>{ui.page=(ui.page+1)%pages;},16);G.text((ui.page+1)+' / '+pages,320,350,11,'#bdc9d7','center',800);
 };
 function airHUD(c,b,C){if(!b.air||b.crash)return;const a=Math.atan2(Math.sin(b.a-C.slope(b.x)),Math.cos(b.a-C.slope(b.x))),ok=a>-.45&&a<.8;
  c.fillStyle='rgba(5,11,20,.85)';c.fillRect(224,220,192,32);G.textFit(tx('align'),320,232,9.5,180,ok?'#73efb6':'#ffb56e','center',900);
  c.strokeStyle=ok?'#73efb6':'#ffb56e';c.lineWidth=2;c.beginPath();c.moveTo(290,244);c.lineTo(350,244);c.stroke();c.strokeStyle='#fff';c.beginPath();c.moveTo(320-Math.cos(a)*22,244+Math.sin(a)*8);c.lineTo(320+Math.cos(a)*22,244-Math.sin(a)*8);c.stroke();
 }
 G.MotoWorkshop={tx,description: id => words['desc_'+id]?tx('desc_'+id):null,plan,apply,open,catalog,airHUD};
})(window);
