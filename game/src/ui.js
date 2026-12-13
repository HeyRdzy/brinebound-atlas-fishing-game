// BRINEBOUND ATLAS — full-screen panels: shop (44 gear + 12 waters), the 96-species
// Atlas, contracts/feats/log ledger, help. Clickable rows + keyboard.
import { WATERS, SPECIES, RODS, LINES, BAITS, RARITY, RARITY_COL, FEATS, NPCS, FIGHTS, RIPPLES } from './data.js';
import { panel, wrap, W, H } from './render.js';
import { clamp } from './engine.js';

export const clickRows = []; // {x,y,w,h,action,arg} rebuilt every frame a panel is open
function row(ctx,x,y,w,h,action,arg,selected){
  clickRows.push({x,y,w,h,action,arg});
  if(selected){ ctx.fillStyle='rgba(242,193,78,0.20)'; ctx.beginPath(); ctx.roundRect(x,y,w,h,7); ctx.fill();
    ctx.strokeStyle='rgba(242,193,78,0.8)'; ctx.lineWidth=1.4; ctx.stroke(); }
}
export function drawShop(ctx, st){
  dim(ctx); panel(ctx,150,56,980,608,'🛒 Pippa\'s Tackle & the Harbour Boats');
  ctx.font='14px system-ui'; ctx.fillStyle='#cfe0e8';
  ctx.fillText(`"A rod is a promise. A line is the part that breaks it." — Pippa Gearwright     🪙 ${st.coins}     [Tab] switch · [↑↓] choose · [Enter] buy/equip/travel · [S/Esc] close`,176,94);
  const tabs=[['rods','🎣 Rods (12)'],['lines','🧵 Lines (8)'],['baits','🪱 Baits (16)'],['travel','⛵ Waters (12)']];
  tabs.forEach(([id,label],i)=>{ const x=176+i*196;
    ctx.fillStyle= st.shopTab===id?'#f2c14e':'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.roundRect(x,106,184,34,8); ctx.fill();
    ctx.fillStyle= st.shopTab===id?'#1a2c3a':'#e8eef2'; ctx.font='bold 15px system-ui';
    ctx.fillText(label,x+16,128); clickRows.push({x,y:106,w:184,h:34,action:'tab',arg:id}); });
  ctx.font='14px system-ui';
  if(st.shopTab==='rods') RODS.forEach((r,i)=>{ const y=152+i*40;
    row(ctx,176,y,928,36,'buy',i,st.sel===i);
    ctx.fillStyle= st.rod===i?'#7fd08a':'#e8eef2';
    ctx.fillText(`${st.rod===i?'▶ ':''}${r.name}`,196,y+24);
    ctx.fillStyle='#9fb4c0'; ctx.fillText(`power x${r.power} · control x${r.control}`,520,y+24);
    ctx.fillStyle= st.ownedRods.includes(i)?'#7fd08a':(st.coins>=r.price?'#f2c14e':'#e07a6a');
    ctx.textAlign='right'; ctx.fillText(st.ownedRods.includes(i)?'OWNED':`${r.price} 🪙`,1084,y+24); ctx.textAlign='left'; });
  if(st.shopTab==='lines') LINES.forEach((l,i)=>{ const y=152+i*56;
    row(ctx,176,y,928,50,'buy',i,st.sel===i);
    ctx.fillStyle= st.line===i?'#7fd08a':'#e8eef2'; ctx.font='16px system-ui';
    ctx.fillText(`${st.line===i?'▶ ':''}${l.name}`,196,y+32);
    ctx.fillStyle='#9fb4c0'; ctx.fillText(`holds ${l.kg} kg of strain before it snaps`,520,y+32);
    ctx.fillStyle= st.ownedLines.includes(i)?'#7fd08a':(st.coins>=l.price?'#f2c14e':'#e07a6a');
    ctx.textAlign='right'; ctx.fillText(st.ownedLines.includes(i)?'OWNED':`${l.price} 🪙`,1084,y+32);
    ctx.textAlign='left'; ctx.font='14px system-ui'; });
  if(st.shopTab==='baits') BAITS.forEach((b,i)=>{ const col=i%2, r=Math.floor(i/2);
    const x=176+col*468, y=152+r*58;
    row(ctx,x,y,452,52,'buy',i,st.sel===i);
    ctx.fillStyle= st.bait===i?'#7fd08a':'#e8eef2'; ctx.font='15px system-ui';
    ctx.fillText(`${st.bait===i?'▶ ':''}${b.name}`,x+18,y+24);
    ctx.fillStyle='#9fb4c0'; ctx.font='12.5px system-ui';
    ctx.fillText(`attracts "${b.kind}" feeders · stock ${st.baitStock[i]||0} · 10 for ${b.price*10} 🪙`,x+18,y+44);
    ctx.font='14px system-ui'; });
  if(st.shopTab==='travel') WATERS.forEach((w,i)=>{ const y=152+i*40;
    row(ctx,176,y,928,36,'buy',i,st.sel===i);
    const locked = st.level<w.unlock;
    ctx.fillStyle= st.water===w.id?'#7fd08a':locked?'#7a8a94':'#e8eef2';
    ctx.fillText(`${st.water===w.id?'▶ ':''}${i+1}. ${w.name}`,196,y+24);
    ctx.fillStyle='#9fb4c0'; ctx.fillText(`${w.depth[0]}–${w.depth[1]} m · ${w.note}`,470,y+24);
    ctx.fillStyle= locked?'#e07a6a':'#f2c14e'; ctx.textAlign='right';
    ctx.fillText(locked?`🔒 Lv ${w.unlock}`:(w.fee?`${w.fee} 🪙 boat`:'free'),1084,y+24); ctx.textAlign='left'; });
}
export function drawAtlas(ctx, st){
  dim(ctx); panel(ctx,70,44,1140,632,`📖 The Brinebound Atlas — ${Object.keys(st.atlas).length}/96 species recorded`);
  ctx.font='13.5px system-ui'; ctx.fillStyle='#cfe0e8';
  ctx.fillText('"Ninety-six species. I have seen ninety-one. The rest keep me humble." — Brother Anselm      [A/Esc] close',96,82);
  WATERS.forEach((w,wi)=>{ const col=wi%3, r=Math.floor(wi/3);
    const x=96+col*376, y=100+r*142;
    const found=SPECIES[w.id].filter(s=>st.atlas[`${w.id}:${s.name}`]).length;
    ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.roundRect(x,y,360,132,9); ctx.fill();
    ctx.fillStyle= found===8?'#7fd08a':'#f2c14e'; ctx.font='bold 14px system-ui';
    ctx.fillText(`${w.name}  ${found}/8${found===8?' ✓ PAGE COMPLETE':''}`,x+12,y+22);
    ctx.font='12px system-ui';
    SPECIES[w.id].forEach((s,i)=>{ const rec=st.atlas[`${w.id}:${s.name}`];
      const sx=x+12+(i%2)*178, sy=y+44+Math.floor(i/2)*21;
      ctx.fillStyle= rec?RARITY_COL[s.rarity]:'rgba(150,165,175,0.55)';
      ctx.fillText(rec?`${'★'.repeat(s.rarity+1)} ${s.name} ${rec.kg}kg`:`☆ ${s.rarity===4?'??? LEGEND ???':'- - - - -'}`,sx,sy); }); });
}
export function drawLedger(ctx, st){
  dim(ctx); panel(ctx,110,48,1060,624,'📋 Contracts, feats & the day ledger');
  ctx.font='14px system-ui'; ctx.fillStyle='#cfe0e8';
  ctx.fillText('[C/Esc] close · contracts pay on completion · feats pay 25 🪙 each',136,86);
  ctx.fillStyle='#f2c14e'; ctx.font='bold 16px system-ui'; ctx.fillText('Today\'s 3 contracts',136,120);
  st.contracts.forEach((c,i)=>{ const y=134+i*64;
    ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.roundRect(136,y,500,56,9); ctx.fill();
    ctx.fillStyle=c.done?'#7fd08a':'#e8eef2'; ctx.font='bold 14.5px system-ui';
    ctx.fillText(`${c.done?'✓':'•'} ${c.name}  (+${c.reward} 🪙)`,152,y+23);
    ctx.fillStyle='#9fb4c0'; ctx.font='12.5px system-ui';
    ctx.fillText(`${c.desc} — ${Math.min(c.progress||0,c.goal)}/${c.goal}`,152,y+43); });
  ctx.fillStyle='#f2c14e'; ctx.font='bold 16px system-ui';
  ctx.fillText(`Creel (${st.creel.length} fish — press M to sell to Marta)`,136,348);
  ctx.font='12.5px system-ui'; ctx.fillStyle='#e8eef2';
  if(!st.creel.length) ctx.fillText('Empty. The gull approves of your honesty.',136,372);
  st.creel.slice(0,9).forEach((f,i)=>{ ctx.fillStyle=RARITY_COL[f.rarity];
    ctx.fillText(`${RARITY[f.rarity]} ${f.name} · ${f.kg} kg · ~${f.price} 🪙 · ${f.hour}`,136,372+i*20); });
  ctx.fillStyle='#f2c14e'; ctx.font='bold 16px system-ui';
  ctx.fillText(`Feats ${Object.keys(st.feats).length}/36`,676,120);
  ctx.font='12px system-ui';
  FEATS.forEach((f,i)=>{ const x=676+(i%2)*238, y=142+Math.floor(i/2)*21;
    ctx.fillStyle= st.feats[f.id]?'#7fd08a':'rgba(150,165,175,0.6)';
    ctx.fillText(`${st.feats[f.id]?'★':'☆'} ${f.name}`,x,y); });
  ctx.fillStyle='#f2c14e'; ctx.font='bold 16px system-ui'; ctx.fillText('Harbour log',676,548);
  ctx.font='11.5px system-ui'; ctx.fillStyle='#9fb4c0';
  st.log.slice(0,5).forEach((l,i)=>wrap(ctx,l,676,570+i*19,468,15));
}
export function drawHelp(ctx, st){
  dim(ctx); panel(ctx,190,52,900,616,'🎣 How to fish the Brinebound way');
  ctx.font='15px system-ui'; ctx.fillStyle='#e8eef2';
  const lines=[
    ['1 · CAST','Hold SPACE to charge, release to cast. Deep casts (gold zone) reach rarer fish.'],
    ['2 · READ THE RIPPLE','Every family telegraphs: Darters = two quick rings · Steady = one slow ring ·'],
    ['','Shakers = trembling cluster · Surgers = bow-wave then swirl · Divers = sinking dark rings.'],
    ['3 · NIBBLE ≠ BITE','Small rings are nibbles. Striking early = false strike, bait lost. Wait for the'],
    ['','gold TRUE BITE rings and the ! — strike inside the gold window for a PERFECT hook.'],
    ['4 · FIGHT THE TENSION','Hold SPACE to reel, SHIFT to slack. Keep tension in the GREEN band.'],
    ['','Never reel against a surge; slack off on head-shakes; a snapped line loses the fish.'],
    ['5 · SELL & UPGRADE','M sells the creel to Marta (dawn/night/storm prices are higher). S opens Pippa\'s'],
    ['','shop: 12 rods, 8 lines, 16 baits, boats to 12 waters. A = Atlas (96 species).'],
    ['6 · THE DAY','05:00 dawn → 24:00 midnight. 3 contracts a day, 36 feats, and Vex Marlowe\'s'],
    ['','daily weight to beat. Unsold fish spoil at midnight. Progress auto-saves.'],
    ['KEYS','SPACE cast/strike/reel · SHIFT slack · B next bait · S shop · A atlas · C contracts'],
    ['','M sell · 1-9,0,-,= travel · H help · P pause · R new game (hold)'],
  ];
  lines.forEach(([a,b],i)=>{ const y=104+i*34;
    ctx.fillStyle='#f2c14e'; ctx.font='bold 14.5px system-ui'; ctx.fillText(a,226,y);
    ctx.fillStyle='#e8eef2'; ctx.font='14.5px system-ui'; ctx.fillText(b,430,y); });
  ctx.fillStyle='#9fb4c0'; ctx.font='13px system-ui';
  NPCS.forEach((n,i)=>ctx.fillText(`${n.name}: ${n.line}`,226,560+i*19));
}
export function drawTitle(ctx, st, t){
  dim(ctx,0.45);
  ctx.textAlign='center';
  ctx.fillStyle='#f2c14e'; ctx.font='bold 64px Georgia,serif';
  ctx.fillText('BRINEBOUND ATLAS',W/2,196);
  ctx.fillStyle='#e8eef2'; ctx.font='20px Georgia,serif';
  ctx.fillText('Read the ripple. Fight the tension. Fill the Atlas.',W/2,238);
  ctx.font='16.5px system-ui'; ctx.fillStyle='#cfe0e8';
  ctx.fillText('12 waters · 96 species · 8 legends · 44 pieces of gear · 24 contracts · 36 feats',W/2,282);
  ctx.fillText('One harbour, dawn to midnight, six weathers — and Vex Marlowe to beat every day.',W/2,308);
  const pulse=0.72+Math.sin(t*3)*0.28;
  ctx.fillStyle=`rgba(255,233,176,${pulse})`; ctx.font='bold 22px system-ui';
  ctx.fillText('Press SPACE or click to cast your first line',W/2,384);
  ctx.font='14px system-ui'; ctx.fillStyle='#9fb4c0';
  ctx.fillText('H help · S shop · A atlas · C contracts · progress auto-saves in your browser',W/2,424);
  ctx.textAlign='left';
}
function dim(ctx,a=0.62){ ctx.fillStyle=`rgba(4,12,20,${a})`; ctx.fillRect(0,0,W,H); }
export function shopCount(st){ return {rods:RODS.length,lines:LINES.length,baits:BAITS.length,travel:WATERS.length}[st.shopTab]; }
