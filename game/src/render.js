// BRINEBOUND ATLAS — canvas rendering: living waters, ripple telegraphs,
// tension fight, dense harbour HUD. Logical size 1280x720, scaled to fit.
import { WATERS, WEATHERS, RARITY, RARITY_COL, RIPPLES } from './data.js';
import { waterOf, rodOf, lineOf, baitOf, fmtClock, clamp, lerp } from './engine.js';

export const W=1280, H=720;
const hex=(h)=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return `rgb(${A.map((v,i)=>Math.round(lerp(v,B[i],t))).join(',')})`;};
export function skyAt(hour, water){
  // dawn 5, morning 8, noon 13, dusk 19, night 22+
  const stops=[[5,'#f7b267','#f2d8a0'],[8,'#a8d8ea','#e8f4d8'],[13,'#7ec8e8','#dff2fa'],
    [18,'#f2a65a','#f7d8a8'],[20,'#3a4a7c','#8a7aa8'],[22,'#101c38','#24365c'],[24,'#0a1428','#1a2c4a']];
  let a=stops[0], b=stops[stops.length-1];
  for(let i=0;i<stops.length-1;i++) if(hour>=stops[i][0]&&hour<=stops[i+1][0]){a=stops[i];b=stops[i+1];break;}
  const t=clamp((hour-a[0])/Math.max(0.01,b[0]-a[0]),0,1);
  return [mix(a[1],b[1],t), mix(a[2],b[2],t)];
}
export function drawScene(ctx, st, t, particles){
  const water = waterOf(st); const [skyTop, skyBot] = skyAt(st.clock, water);
  const horizon = 430;
  const g = ctx.createLinearGradient(0,0,0,horizon);
  g.addColorStop(0,skyTop); g.addColorStop(1,skyBot);
  ctx.fillStyle=g; ctx.fillRect(0,0,W,horizon);
  drawCelestial(ctx, st, t); drawBackdrop(ctx, st, water, horizon, t);
  // water body
  const wg = ctx.createLinearGradient(0,horizon,0,H);
  wg.addColorStop(0,water.water[0]); wg.addColorStop(1,water.water[1]);
  ctx.fillStyle=wg; ctx.fillRect(0,horizon,W,H-horizon);
  drawWaves(ctx, st, water, horizon, t);
  drawShore(ctx, st, water, horizon, t);
  drawFisher(ctx, st, t);
  drawLineAndBobber(ctx, st, horizon, t);
  drawParticles(ctx, particles);
  drawForeground(ctx, t);
  if(st.weather===3||st.weather===5) drawRain(ctx, t, st.weather===5);
  if(st.weather===4) drawFog(ctx, t);
  drawVignette(ctx);
}
function drawCelestial(ctx, st, t){
  const dayT = clamp((st.clock-5)/14,0,1); // 5..19 sun path
  if(st.clock<19.5){ const x=140+dayT*1000, y=340-Math.sin(dayT*Math.PI)*260;
    const glow=ctx.createRadialGradient(x,y,4,x,y,90);
    glow.addColorStop(0,'rgba(255,236,170,0.95)'); glow.addColorStop(1,'rgba(255,236,170,0)');
    ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(x,y,90,0,7); ctx.fill();
    ctx.fillStyle='#fff3c4'; ctx.beginPath(); ctx.arc(x,y,26,0,7); ctx.fill(); }
  if(st.clock>=19){ const nt=clamp((st.clock-19)/5,0,1), x=200+nt*850, y=300-Math.sin(nt*Math.PI)*210;
    ctx.fillStyle='#eef2f8'; ctx.beginPath(); ctx.arc(x,y,20,0,7); ctx.fill();
    ctx.fillStyle='rgba(16,24,48,0.85)'; ctx.beginPath(); ctx.arc(x+9,y-5,17,0,7); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.8)';
    for(let i=0;i<70;i++){ const sx=(i*173)%W, sy=(i*97)%300;
      if(Math.sin(t*2+i)>0.2) ctx.fillRect(sx,sy,2,2); } }
  if(st.water==='aurora' && st.clock>=19){ // aurora ribbons
    for(let band=0;band<3;band++){ ctx.beginPath();
      for(let x=0;x<=W;x+=16){ const y=70+band*36+Math.sin(x/180+t*0.7+band)*26;
        x===0?ctx.moveTo(x,y):ctx.lineTo(x,y); }
      ctx.strokeStyle=`rgba(${80+band*40},255,${170-band*30},${0.20-band*0.05})`;
      ctx.lineWidth=22-band*5; ctx.stroke(); } }
}
function drawBackdrop(ctx, st, water, horizon, t){
  // parallax far range — pale, slow, gives the scene its depth
  ctx.fillStyle='rgba(120,150,175,0.38)';
  ctx.beginPath(); ctx.moveTo(0,horizon);
  [330,205,295,175,280,225,330].forEach((y,i)=>ctx.lineTo(i*(W/6)+Math.sin(t*0.05+i)*4,y));
  ctx.lineTo(W,horizon); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.35)'; // snow caps on the far range
  [205,175,225].forEach((y,i)=>{ const x=(i*2+1)*(W/6);
    ctx.beginPath(); ctx.moveTo(x-17,y+20); ctx.lineTo(x,y); ctx.lineTo(x+17,y+20);
    ctx.lineTo(x+6,y+13); ctx.lineTo(x,y+19); ctx.lineTo(x-6,y+13); ctx.closePath(); ctx.fill(); });
  ctx.fillStyle='rgba(30,48,64,0.62)';
  ctx.beginPath(); ctx.moveTo(0,horizon);
  const peaks = water.kind==='fjord'||water.kind==='arctic' ? [300,150,260,110,240,170,300]
    : water.kind==='volcanic' ? [330,210,300,180,320,240,330] : [360,290,340,270,350,300,360];
  peaks.forEach((y,i)=>ctx.lineTo(i*(W/(peaks.length-1)),y));
  ctx.lineTo(W,horizon); ctx.closePath(); ctx.fill();
  if(water.kind==='volcanic'){ ctx.fillStyle='rgba(255,120,50,0.8)';
    ctx.beginPath(); ctx.ellipse(640,196,26,7,0,0,7); ctx.fill();
    ctx.fillStyle='rgba(90,90,90,0.35)';
    for(let i=0;i<5;i++){ ctx.beginPath(); ctx.arc(640+Math.sin(t+i)*14,170-i*22,12+i*5,0,7); ctx.fill(); } }
  // tree / reed silhouettes
  ctx.fillStyle='rgba(22,40,34,0.8)';
  for(let i=0;i<26;i++){ const x=(i*53+20)%W, hgt=26+((i*37)%38);
    if(x>250&&x<430) continue; // keep the pier clear
    ctx.beginPath(); ctx.moveTo(x,horizon); ctx.lineTo(x+7,horizon-hgt); ctx.lineTo(x+14,horizon);
    ctx.closePath(); ctx.fill(); }
  if(water.kind==='flooded'){ ctx.strokeStyle='rgba(40,34,24,0.9)'; ctx.lineWidth=5;
    for(const x of [120,880,1060]){ ctx.beginPath(); ctx.moveTo(x,horizon+60); ctx.lineTo(x,horizon-70);
      ctx.moveTo(x,horizon-40); ctx.lineTo(x-38,horizon-84); ctx.moveTo(x,horizon-52); ctx.lineTo(x+40,horizon-92);
      ctx.stroke(); ctx.fillStyle='rgba(200,60,50,0.9)';
      for(let i=0;i<6;i++){ ctx.beginPath(); ctx.arc(x-30+i*13,horizon-78+((i*29)%16),4,0,7); ctx.fill(); } } }
  if(water.kind==='wreck'){ ctx.save(); ctx.translate(950,horizon+8); ctx.rotate(-0.16);
    ctx.fillStyle='rgba(52,42,36,0.95)'; ctx.fillRect(-90,-16,180,20);
    ctx.fillRect(-6,-118,7,104); ctx.fillRect(-52,-88,5,74);
    ctx.strokeStyle='rgba(220,214,196,0.75)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(0,-116); ctx.lineTo(58,-20); ctx.moveTo(0,-116); ctx.lineTo(-84,-18); ctx.stroke();
    ctx.restore(); }
}
function drawWaves(ctx, st, water, horizon, t){
  for(let row=0;row<9;row++){ const y=horizon+14+row*30, amp=2+row*0.7;
    ctx.beginPath();
    for(let x=0;x<=W;x+=14){ const yy=y+Math.sin(x/90+t*(1.1+row*0.12)+row*1.7)*amp;
      x===0?ctx.moveTo(x,yy):ctx.lineTo(x,yy); }
    ctx.strokeStyle=`rgba(255,255,255,${0.05+row*0.016})`; ctx.lineWidth=2; ctx.stroke(); }
  // sparkle path under sun/moon
  const cx = st.clock<19.5 ? 140+clamp((st.clock-5)/14,0,1)*1000 : 200+clamp((st.clock-19)/5,0,1)*850;
  ctx.fillStyle = st.water==='moonwake' ? 'rgba(120,255,220,0.5)' : 'rgba(255,240,190,0.4)';
  for(let i=0;i<46;i++){ const yy=horizon+10+((i*61)%250), spread=18+(yy-horizon)*0.35;
    const xx=cx+Math.sin(i*12.9+t*2)*spread;
    if(Math.sin(t*3+i*2.2)>0) ctx.fillRect(xx,yy,10+((i*7)%16),2); }
  if(st.water==='moonwake'||st.water==='ninth'){ ctx.fillStyle='rgba(110,255,215,0.55)';
    for(let i=0;i<60;i++){ const x=(i*211+t*12)%W, y=horizon+16+((i*83)%260);
      if(Math.sin(t*2.4+i)>0.3){ ctx.beginPath(); ctx.arc(x,y,2,0,7); ctx.fill(); } } }
}
function drawShore(ctx, st, water, horizon, t){
  // pier planks from left
  ctx.fillStyle='#6a4c2e'; ctx.fillRect(0,horizon+58,360,14);
  ctx.fillStyle='#7d5a36';
  for(let x=6;x<356;x+=26) ctx.fillRect(x,horizon+58,22,14);
  ctx.fillStyle='#4e3820';
  for(const x of [30,150,270,340]) ctx.fillRect(x,horizon+70,12,86);
  // lantern posts (lit from dusk)
  for(const x of [70,320]){ ctx.fillStyle='#3a2c1c'; ctx.fillRect(x,horizon-6,6,66);
    const lit = st.clock>=18.5||st.clock<6.5;
    if(lit){ const glow=ctx.createRadialGradient(x+3,horizon-16,2,x+3,horizon-16,54);
      glow.addColorStop(0,'rgba(255,190,90,0.85)'); glow.addColorStop(1,'rgba(255,190,90,0)');
      ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(x+3,horizon-16,54,0,7); ctx.fill(); }
    ctx.fillStyle=lit?'#ffcf7a':'#8a94a0'; ctx.fillRect(x-4,horizon-26,14,18);
    ctx.strokeStyle='#2c2114'; ctx.lineWidth=2; ctx.strokeRect(x-4,horizon-26,14,18); }
  // crates, barrel, creel basket
  ctx.fillStyle='#8a6a42'; ctx.fillRect(96,horizon+24,44,34); ctx.fillRect(104,horizon-2,36,28);
  ctx.strokeStyle='#5c452a'; ctx.strokeRect(96,horizon+24,44,34); ctx.strokeRect(104,horizon-2,36,28);
  ctx.fillStyle='#7a4a2c'; ctx.beginPath(); ctx.ellipse(196,horizon+42,20,17,0,0,7); ctx.fill();
  ctx.fillStyle='#a8824e'; ctx.beginPath(); ctx.ellipse(248,horizon+46,26,13,0,0,7); ctx.fill();
  if(st.creel.length){ ctx.fillStyle='#c8d8dc';
    for(let i=0;i<Math.min(6,st.creel.length);i++){ ctx.beginPath();
      ctx.ellipse(236+i*6,horizon+38-(i%2)*5,9,4,0.4,0,7); ctx.fill(); } }
  // the gull
  const gx=150+Math.sin(t*0.6)*8, gy=horizon-40+Math.sin(t*2.1)*3;
  ctx.fillStyle='#f2f4f6'; ctx.beginPath(); ctx.ellipse(gx,gy,15,8,0,0,7); ctx.fill();
  ctx.beginPath(); ctx.arc(gx+13,gy-6,6,0,7); ctx.fill();
  ctx.fillStyle='#f2a03a'; ctx.beginPath(); ctx.moveTo(gx+18,gy-6); ctx.lineTo(gx+29,gy-3); ctx.lineTo(gx+18,gy-1); ctx.fill();
  ctx.fillStyle='#222'; ctx.beginPath(); ctx.arc(gx+15,gy-7,1.6,0,7); ctx.fill();
}
export const FISHER={x:330,y:488}; // feet on pier (horizon 430 + 58)
function drawFisher(ctx, st, t){
  const {x,y}=FISHER; const fighting=st.phase==='fight';
  const lean = fighting? st.tension*10 : Math.sin(t*1.4)*1.5;
  ctx.save(); ctx.translate(x,y); ctx.rotate(lean*Math.PI/180*0.35);
  // legs, coat, head, hat
  ctx.strokeStyle='#2c3440'; ctx.lineWidth=9; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(0,-52); ctx.lineTo(-11,0); ctx.moveTo(0,-52); ctx.lineTo(13,0); ctx.stroke();
  ctx.fillStyle='#31556b'; ctx.beginPath();
  ctx.moveTo(-13,-52); ctx.lineTo(13,-52); ctx.lineTo(10,-104); ctx.lineTo(-10,-104); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#c0392b'; ctx.fillRect(-11,-86,22,7); // scarf
  ctx.fillStyle='#e8b88a'; ctx.beginPath(); ctx.arc(2,-116,11,0,7); ctx.fill();
  ctx.fillStyle='#f2c14e'; ctx.beginPath(); ctx.ellipse(2,-124,19,5,0,0,7); ctx.fill();
  ctx.fillRect(-8,-138,20,15);
  // arms to rod grip
  ctx.strokeStyle='#31556b'; ctx.lineWidth=8;
  ctx.beginPath(); ctx.moveTo(6,-96); ctx.lineTo(30,-78); ctx.moveTo(4,-88); ctx.lineTo(42,-84); ctx.stroke();
  ctx.restore();
  // rod: grip -> tip, bends with tension / cast power
  const grip={x:x+34,y:y-80};
  const bend = st.phase==='casting'? -st.castPower*46 : fighting? st.tension*38 : Math.sin(t*1.4)*3;
  const tip={x:grip.x+168, y:grip.y-118+bend};
  ctx.strokeStyle='#4a3421'; ctx.lineWidth=4; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(grip.x-16,grip.y+8);
  ctx.quadraticCurveTo(grip.x+86,grip.y-84+bend*0.4,tip.x,tip.y); ctx.stroke();
  ctx.fillStyle='#222'; ctx.beginPath(); ctx.arc(grip.x+6,grip.y+4,7,0,7); ctx.fill();
  st._rodTip=tip;
}
function bobberPos(st, horizon, t){
  const bx = 430 + st.bobber.x*760;
  const by = horizon + 44 + st.bobber.y*128 + Math.sin(t*2.2)*3;
  return {x:bx,y:by};
}
function drawLineAndBobber(ctx, st, horizon, t){
  const tip = st._rodTip || {x:532,y:290};
  if(st.phase==='idle'||st.phase==='casting'){
    if(st.phase==='casting'){ // lure swinging at tip
      ctx.strokeStyle='rgba(240,240,240,0.85)'; ctx.lineWidth=1.6;
      ctx.beginPath(); ctx.moveTo(tip.x,tip.y); ctx.lineTo(tip.x+18,tip.y+44+st.castPower*20); ctx.stroke();
      ctx.fillStyle='#e74c3c'; ctx.beginPath(); ctx.arc(tip.x+18,tip.y+50+st.castPower*20,5,0,7); ctx.fill(); }
    return; }
  const b = bobberPos(st,horizon,t);
  const fighting = st.phase==='fight';
  const fishX = fighting? lerp(b.x, 470, 1-st.fishDist) : b.x;
  const fishY = fighting? b.y+26+Math.sin(t*6)*8 : b.y+16;
  // line with sag (less sag as tension rises)
  const sag = fighting? (1-st.tension)*36 : 42;
  ctx.strokeStyle= fighting&&st.tension>0.82 ? 'rgba(255,90,70,0.95)' : 'rgba(245,245,245,0.9)';
  ctx.lineWidth= fighting?2.2:1.6;
  ctx.beginPath(); ctx.moveTo(tip.x,tip.y);
  ctx.quadraticCurveTo((tip.x+fishX)/2,(tip.y+fishY)/2+sag,fishX,fishY-6); ctx.stroke();
  // fish shadow / fighting fish
  if(fighting && st.hook){ drawFish(ctx, fishX, fishY, st.hook, t, st.hook.running); }
  else { ctx.fillStyle='rgba(10,30,40,0.35)';
    ctx.beginPath(); ctx.ellipse(b.x,b.y+22,26,8,0,0,7); ctx.fill(); }
  // ripples: the telegraph language
  const nibbling = st.phase==='nibble', biting = st.phase==='bite';
  if(nibbling||biting||st.phase==='waiting'){
    const rings = biting?4: nibbling?3:1;
    for(let i=0;i<rings;i++){ const phase=((t*(biting?1.6:0.9))+i/rings)%1;
      ctx.beginPath(); ctx.ellipse(b.x,b.y,10+phase*(biting?92:62),(10+phase*(biting?92:62))*0.32,0,0,7);
      ctx.strokeStyle= biting?`rgba(255,210,90,${0.9-phase*0.8})`:`rgba(255,255,255,${0.55-phase*0.45})`;
      ctx.lineWidth=biting?3:2; ctx.stroke(); } }
  // bobber
  const dip = biting? 7 : nibbling? 3+Math.sin(t*16)*2 : 0;
  ctx.fillStyle='#e74c3c'; ctx.beginPath(); ctx.arc(b.x,b.y+dip,7,Math.PI,0); ctx.fill();
  ctx.fillStyle='#f6f6f6'; ctx.beginPath(); ctx.arc(b.x,b.y+dip,7,0,Math.PI); ctx.fill();
  if(biting){ ctx.fillStyle='#ffd23e'; ctx.font='bold 34px system-ui'; ctx.textAlign='center';
    ctx.fillText('!', b.x, b.y-34+Math.sin(t*10)*3); }
}
export function drawFish(ctx, x, y, hook, t, running){
  const s=hook.species, scale=clamp(0.65+hook.kg*0.11,0.65,1.75);
  ctx.save(); ctx.translate(x,y); ctx.scale(-scale,scale);
  ctx.rotate(Math.sin(t*(running?9:5))*0.14);
  const body = s.rarity>=4?'#f2c14e':s.rarity===3?'#9a6ae0':s.rarity===2?'#4a9ac8':'#7a9aa8';
  ctx.fillStyle=body; ctx.beginPath(); ctx.ellipse(0,0,34,13,0,0,7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-30,0); ctx.lineTo(-50,-15); ctx.lineTo(-50,15); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(4,4,24,6,0,0,7); ctx.fill();
  ctx.fillStyle='#14202a'; ctx.beginPath(); ctx.arc(22,-3,3.4,0,7); ctx.fill();
  ctx.strokeStyle='rgba(20,32,42,0.6)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(14,0,9,-1.1,1.1); ctx.stroke();
  ctx.restore();
}
function drawForeground(ctx, t){ // near reeds, bottom corners — foreground parallax
  ctx.strokeStyle='rgba(8,20,16,0.85)'; ctx.lineCap='round';
  for(let i=0;i<34;i++){ const side=i<17?0:1;
    const x= side? W-8-(i-17)*11 : 8+i*11;
    const hgt=54+((i*41)%70), sway=Math.sin(t*1.3+i)*5;
    ctx.lineWidth=3.4; ctx.beginPath(); ctx.moveTo(x,H);
    ctx.quadraticCurveTo(x+sway*0.4,H-hgt*0.6,x+sway,H-hgt); ctx.stroke();
    ctx.fillStyle='rgba(8,20,16,0.9)';
    ctx.beginPath(); ctx.ellipse(x+sway,H-hgt,3.4,9,sway*0.04,0,7); ctx.fill(); } }
function drawRain(ctx,t,storm){ ctx.strokeStyle='rgba(190,215,240,0.55)'; ctx.lineWidth=1.6;
  ctx.beginPath();
  for(let i=0;i<(storm?170:100);i++){ const x=(i*97+t*(storm?620:420))%(W+80)-40;
    const y=(i*61+t*760)%H; ctx.moveTo(x,y); ctx.lineTo(x-(storm?9:4),y+17); }
  ctx.stroke(); }
function drawFog(ctx,t){ for(let i=0;i<5;i++){ const y=330+i*66;
    const g=ctx.createLinearGradient(0,y-30,0,y+30);
    g.addColorStop(0,'rgba(230,238,242,0)'); g.addColorStop(0.5,'rgba(230,238,242,0.34)');
    g.addColorStop(1,'rgba(230,238,242,0)'); ctx.fillStyle=g;
    ctx.fillRect(Math.sin(t*0.3+i)*40-40,y-30,W+80,60); } }
function drawParticles(ctx, ps){ for(const p of ps){ ctx.globalAlpha=clamp(p.life,0,1);
    ctx.fillStyle=p.col; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill(); }
  ctx.globalAlpha=1; }
function drawVignette(ctx){ const g=ctx.createRadialGradient(W/2,H/2,H*0.42,W/2,H/2,H*0.95);
  g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(4,10,18,0.42)');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
export function panel(ctx,x,y,w,h,title){
  ctx.fillStyle='rgba(10,22,32,0.82)'; ctx.beginPath(); ctx.roundRect(x,y,w,h,12); ctx.fill();
  ctx.strokeStyle='rgba(242,193,78,0.55)'; ctx.lineWidth=1.6; ctx.stroke();
  if(title){ ctx.fillStyle='#f2c14e'; ctx.font='bold 15px system-ui'; ctx.textAlign='left';
    ctx.fillText(title,x+14,y+24); }
}
export function drawHUD(ctx, st, t){
  const water=waterOf(st), weather=WEATHERS[st.weather];
  // top bar
  ctx.fillStyle='rgba(8,18,28,0.88)'; ctx.fillRect(0,0,W,54);
  ctx.fillStyle='#f2c14e'; ctx.font='bold 21px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText('BRINEBOUND ATLAS',16,35);
  ctx.font='15px system-ui'; ctx.fillStyle='#e8eef2';
  ctx.fillText(`Day ${st.day} · ${fmtClock(st.clock)} ${st.clock<8?'(dawn)':st.clock<18?'(day)':st.clock<20?'(dusk)':'(night)'} · ${weather.icon} ${weather.name}`,300,34);
  ctx.fillText(`🪙 ${st.coins} · Lv ${st.level} (${st.xp}/${st.level*120} XP)`,640,34);
  ctx.fillText(`🎣 ${rodOf(st).name} · ${lineOf(st).name} · ${baitOf(st).name} x${st.baitStock[st.bait]||0}`,880,34);
  // day progress ribbon
  ctx.fillStyle='rgba(255,255,255,0.14)'; ctx.fillRect(300,42,320,5);
  ctx.fillStyle='#f2c14e'; ctx.fillRect(300,42,320*clamp((st.clock-5)/19,0,1),5);
  // right rail: water + creel + rival + contracts
  panel(ctx,1012,66,252,196,`📍 ${water.name}`);
  ctx.font='13px system-ui'; ctx.fillStyle='#cfe0e8';
  wrap(ctx,water.note,1026,104,224,17);
  ctx.fillStyle='#e8eef2';
  ctx.fillText(`Depth ${water.depth[0]}–${water.depth[1]} m · 8 species here`,1026,150);
  const foundHere=Object.keys(st.atlas).filter(k=>k.startsWith(st.water+':')).length;
  ctx.fillText(`Atlas: ${Object.keys(st.atlas).length}/96 · this water ${foundHere}/8`,1026,172);
  ctx.fillText(`Creel: ${st.creel.length} fish · ${st.creel.reduce((a,f)=>a+f.kg,0).toFixed(1)} kg`,1026,194);
  ctx.fillText(`Today: ${st.dayStats.catches} fish · ${st.dayStats.kg.toFixed(1)} kg`,1026,216);
  ctx.fillStyle= st.dayStats.kg>st.rivalKg?'#7fd08a':'#f0a868';
  ctx.fillText(`⚔ Vex Marlowe: ${st.rivalKg} kg to beat`,1026,238);
  panel(ctx,1012,272,252,142,'📋 Today\'s contracts');
  ctx.font='12.5px system-ui';
  st.contracts.forEach((c,i)=>{ ctx.fillStyle=c.done?'#7fd08a':'#e8eef2';
    ctx.fillText(`${c.done?'✓':'•'} ${c.name}`,1026,312+i*34);
    ctx.fillStyle='#9fb4c0'; ctx.font='11.5px system-ui';
    ctx.fillText(`   ${Math.min(c.progress||0,c.goal)}/${c.goal} · +${c.reward} coins`,1026,328+i*34);
    ctx.font='12.5px system-ui'; });
  // left rail: event + stats
  panel(ctx,14,66,238,150,'📰 Harbour notice');
  ctx.font='12.5px system-ui'; ctx.fillStyle='#e8eef2'; wrap(ctx,st.event,28,104,212,16);
  ctx.fillStyle='#9fb4c0';
  ctx.fillText(`Casts ${st.stats.casts} · Caught ${st.stats.catches}`,28,158);
  ctx.fillText(`Perfect ${st.stats.perfect} · Snaps ${st.stats.snaps}`,28,178);
  ctx.fillText(`False strikes ${st.stats.falseStrikes} · Streak ${st.stats.streak}`,28,198);
  // bottom message + controls
  ctx.fillStyle='rgba(8,18,28,0.88)'; ctx.fillRect(0,H-64,W,64);
  ctx.font='15px system-ui'; ctx.fillStyle='#ffe9b0'; ctx.textAlign='left';
  wrap(ctx,st.message||'',16,H-38,900,19);
  ctx.font='12.5px system-ui'; ctx.fillStyle='#9fb4c0'; ctx.textAlign='right';
  ctx.fillText('SPACE cast/strike/reel · SHIFT slack · B bait · S shop · A atlas',W-16,H-40);
  ctx.fillText('C contracts · 1–= travel · M sell · H help · P pause',W-16,H-20);
  ctx.textAlign='left';
  if(st.phase==='casting'){ // power meter
    panel(ctx,470,560,340,64,'CAST POWER — release SPACE');
    ctx.fillStyle='rgba(255,255,255,0.15)'; ctx.fillRect(490,596,300,14);
    const grad=ctx.createLinearGradient(490,0,790,0);
    grad.addColorStop(0,'#7fd08a'); grad.addColorStop(0.72,'#f2c14e'); grad.addColorStop(1,'#e74c3c');
    ctx.fillStyle=grad; ctx.fillRect(490,596,300*st.castPower,14);
    ctx.fillStyle='#fff'; ctx.font='12px system-ui';
    ctx.fillText('shallow',490,592); ctx.textAlign='right'; ctx.fillText('deep = rarer',790,592); ctx.textAlign='left'; }
  if(st.phase==='waiting'||st.phase==='nibble'){
    panel(ctx,430,560,420,64, st.phase==='nibble'?'〰 NIBBLE — do not strike yet':'〰 Read the ripple…');
    ctx.font='13px system-ui'; ctx.fillStyle='#cfe0e8';
    ctx.fillText(st.hook?`Telegraph: ${RIPPLES[st.hook.species.fight]}`:'',448,600); }
  if(st.phase==='bite'){ panel(ctx,470,552,340,72,'⚡ TRUE BITE — SPACE!');
    ctx.fillStyle='#ffd23e'; ctx.font='bold 17px system-ui';
    ctx.fillText('Strike inside the gold window for PERFECT',492,604); }
  if(st.phase==='fight'&&st.hook){ const h=st.hook;
    panel(ctx,380,536,520,88,`🎣 ${h.species.name} · ${h.kg} kg · ${h.fight.label}${h.running?' — RUNNING!':' — resting, reel!'}`);
    // tension bar with green band
    ctx.fillStyle='rgba(255,255,255,0.15)'; ctx.fillRect(404,584,472,16);
    ctx.fillStyle='rgba(127,208,138,0.55)'; ctx.fillRect(404+472*0.3,584,472*0.42,16);
    ctx.fillStyle='rgba(231,76,60,0.6)'; ctx.fillRect(404+472*0.82,584,472*0.18,16);
    ctx.fillStyle= st.tension>0.82?'#ff5a46':'#ffe9b0';
    ctx.fillRect(404+472*clamp(st.tension,0,1)-3,580,6,24);
    ctx.font='12px system-ui'; ctx.fillStyle='#cfe0e8';
    ctx.fillText(`TENSION ${Math.round(st.tension*100)}% · line ${lineOf(st).kg} kg · distance ${Math.max(0,Math.round(st.fishDist*40))} m · ${h.fight.desc}`,404,618); }
}
export function wrap(ctx,text,x,y,maxW,lh){ const words=String(text).split(' '); let line='',yy=y;
  for(const w of words){ const test=line?line+' '+w:w;
    if(ctx.measureText(test).width>maxW&&line){ ctx.fillText(line,x,yy); line=w; yy+=lh; } else line=test; }
  if(line) ctx.fillText(line,x,yy); return yy; }
