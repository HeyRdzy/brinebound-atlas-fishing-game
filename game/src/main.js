// BRINEBOUND ATLAS — entry point: game loop, keyboard/mouse, WebAudio synth,
// particles, auto-save, and staged screenshot states (?shot=cover|fight|atlas|shop).
import { WATERS, BAITS, SPECIES } from './data.js';
import { newState, startDay, tickClock, beginCast, releaseCast, tickWaiting, strike,
  tickFight, sellCreel, buy, save, load, say, mulberry, clamp, awardFeat } from './engine.js';
import { drawScene, drawHUD, W, H } from './render.js';
import { drawShop, drawAtlas, drawLedger, drawHelp, drawTitle, clickRows, shopCount } from './ui.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '7', 10);
const shot = params.get('shot');
let st = (!shot && load()) || newState(seed);
let rnd = mulberry(seed * 104729 + 5);
if (!st.dayStats) startDay(st, rnd);
let screen = shot ? 'game' : 'title'; // title | game | shop | atlas | ledger | help
const input = { reel:false, slack:false };
const particles = [];
let last = performance.now(), saveT = 0, gullT = 40;

// --- tiny WebAudio synth (no audio files) --------------------------------------
let AC = null;
function tone(freq, dur=0.14, type='sine', gain=0.06, slide=0){
  if (st.muted) return;
  try{ AC = AC || new (window.AudioContext||window.webkitAudioContext)();
    const o=AC.createOscillator(), g=AC.createGain();
    o.type=type; o.frequency.value=freq;
    if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide), AC.currentTime+dur);
    g.gain.setValueAtTime(gain, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime+dur);
    o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime+dur);
  }catch(e){}
}
const sfx = {
  cast:()=>tone(520,0.22,'sine',0.05,420), splash:()=>tone(220,0.18,'triangle',0.07,-120),
  nibble:()=>tone(880,0.07,'sine',0.035), bite:()=>{tone(1175,0.12,'square',0.045);setTimeout(()=>tone(1568,0.16,'square',0.045),90);},
  hook:()=>tone(660,0.16,'triangle',0.07,330), snap:()=>tone(160,0.3,'sawtooth',0.08,-110),
  land:()=>{[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,0.18,'triangle',0.06),i*95));},
  coin:()=>{tone(1319,0.1,'square',0.04);setTimeout(()=>tone(1760,0.16,'square',0.04),80);},
  gull:()=>tone(1400,0.16,'sawtooth',0.03,-700),
};
function splash(x,y,n=16,col='#dff2fa'){ for(let i=0;i<n;i++) particles.push({
  x,y,vx:(rnd()-0.5)*150,vy:-40-rnd()*130,r:1.6+rnd()*2.6,life:0.9,col}); }
function sparkle(x,y){ splash(x,y,22,'#ffd23e'); }

// --- staged screenshot states (real game state, deterministic) ------------------
function stageShot(name){
  st = newState(7); rnd = mulberry(7*104729+5); startDay(st, rnd);
  st.level=8; st.coins=1240; st.rod=4; st.line=3; st.ownedRods=[0,1,2,3,4]; st.ownedLines=[0,1,2,3];
  st.baitStock={0:20,3:14,5:9,7:6,8:5}; st.bait=5;
  // a believable atlas: 41 species recorded across 7 waters
  let n=0; for(const w of WATERS) for(const s of SPECIES[w.id]){
    if(n<41 && s.rarity<4){ st.atlas[`${w.id}:${s.name}`]={kg:+(s.minKg+(s.maxKg-s.minKg)*0.55).toFixed(2),day:2}; n++; } }
  st.stats={casts:64,catches:41,misses:6,falseStrikes:3,snaps:2,perfect:9,sold:33,earned:2840,biggest:7.4,streak:4,bestStreak:7};
  st.creel=[{name:'Harbour Pollack',kg:1.8,price:21,rarity:1,water:'gullwater',hour:'06:12'},
    {name:'Old Mooring Cod',kg:3.9,price:54,rarity:2,water:'gullwater',hour:'06:40'},
    {name:'Lantern Sardine',kg:0.3,price:31,rarity:2,water:'gullwater',hour:'05:58'}];
  st.dayStats.catches=7; st.dayStats.kg=11.6; st.dayStats.species={'Harbour Pollack':1,'Old Mooring Cod':1};
  st.contracts[0].progress=Math.min(2,st.contracts[0].goal);
  if(name==='cover'){ st.clock=6.4; st.weather=0; st.phase='waiting';
    st.bobber={x:0.72,y:0.62,depth:4.6};
    st.hook={species:SPECIES.gullwater[6],kg:3.9,nibbles:2,nibbleIdx:1,timer:2,state:'nibble',
      fight:{label:'Steady',desc:'constant pull',run:[1.4,2.2],rest:[0.4,0.8],power:1},runT:1,running:false};
    st.phase='nibble'; say(st,'Nibble rings at Gullwater Pier — a Steady family. Wait for the gold TRUE BITE…'); }
  if(name==='fight'){ st.clock=19.6; st.weather=2; st.water='moonwake'; st.phase='fight';
    st.bobber={x:0.8,y:0.7,depth:16.5}; st.tension=0.63; st.fishDist=0.55; st.fightTime=8.4; st.greenTime=7.1;
    st.hook={species:SPECIES.moonwake[3],kg:9.8,nibbles:0,nibbleIdx:0,timer:0,state:'bite',perfect:true,
      fight:{label:'Surger',desc:'long surges; never reel against a surge',run:[1.8,3],rest:[0.9,1.6],power:1.35},
      runT:1.4,running:true};
    say(st,'PERFECT STRIKE! Bay Tarpon — 9.8 kg, Surger pattern. Slack off, it is running!'); }
  if(name==='atlas'){ st.clock=13.2; screen='atlas';
    say(st,'The Atlas: 41 of 96 species. Brother Anselm has seen ninety-one.'); }
  if(name==='shop'){ st.clock=17.8; screen='shop'; st.shopTab='rods'; st.sel=5;
    say(st,'Pippa\'s shop: 12 rods, 8 lines, 16 baits — and boats to 12 waters.'); }
  st.messageT=999;
}
if (shot) stageShot(shot);

// --- input -----------------------------------------------------------------------
const TRAVEL_KEYS = ['1','2','3','4','5','6','7','8','9','0','-','='];
addEventListener('keydown', (e)=>{
  if (e.repeat && e.code!=='Space') return;
  const k = e.key.toLowerCase();
  if (screen==='title'){ if(e.code==='Space'||k==='enter'){ screen='game'; sfx.cast(); } return; }
  if (screen==='shop'){
    if(k==='tab'){ e.preventDefault();
      const tabs=['rods','lines','baits','travel'];
      st.shopTab=tabs[(tabs.indexOf(st.shopTab)+1)%4]; st.sel=0; }
    else if(k==='arrowdown'||k==='s'&&e.shiftKey) st.sel=Math.min(shopCount(st)-1,st.sel+1);
    else if(k==='arrowup') st.sel=Math.max(0,st.sel-1);
    else if(k==='enter'){ buy(st,st.shopTab,st.sel); sfx.coin(); }
    else if(k==='escape'||k==='s') screen='game';
    return; }
  if (screen!=='game'){ if(k==='escape'||k==='a'||k==='c'||k==='h') screen='game'; return; }
  if (e.code==='Space'){ e.preventDefault();
    if (st.phase==='idle'){ if(beginCast(st)) tone(300,0.1,'sine',0.04,200); }
    else if (st.phase==='nibble'||st.phase==='bite'){ const was=st.phase; strike(st,rnd);
      if(st.phase==='fight'){ sfx.hook(); splash(430+st.bobber.x*760,560,20); }
      else if(was==='nibble') sfx.snap(); }
    else if (st.phase==='fight') input.reel=true;
  }
  if (e.code==='ShiftLeft'||e.code==='ShiftRight') input.slack=true;
  if (k==='b'){ // next bait with stock
    for(let i=1;i<=BAITS.length;i++){ const idx=(st.bait+i)%BAITS.length;
      if((st.baitStock[idx]||0)>0){ st.bait=idx; say(st,`Bait: ${BAITS[idx].name} (attracts ${BAITS[idx].kind} feeders) x${st.baitStock[idx]}`); break; } } }
  if (k==='s') screen='shop';
  if (k==='a') screen='atlas';
  if (k==='c') screen='ledger';
  if (k==='h') screen='help';
  if (k==='m'){ if(sellCreel(st)>0) sfx.coin(); }
  if (k==='p'){ st.paused=!st.paused; say(st, st.paused?'Paused. The fish wait.':'Resumed.'); }
  const ti = TRAVEL_KEYS.indexOf(e.key);
  if (ti>=0 && st.phase==='idle') buy(st,'travel',ti);
});
addEventListener('keyup', (e)=>{
  if (e.code==='Space'){ input.reel=false;
    if (screen==='game' && st.phase==='casting'){ releaseCast(st,rnd); sfx.cast();
      setTimeout(()=>{ sfx.splash(); splash(430+st.bobber.x*760, 430+66+st.bobber.y*190, 18); },260); } }
  if (e.code==='ShiftLeft'||e.code==='ShiftRight') input.slack=false;
});
canvas.addEventListener('pointerdown', (e)=>{
  const r=canvas.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*W, y=(e.clientY-r.top)/r.height*H;
  if (screen==='title'){ screen='game'; return; }
  for(const row of clickRows){ if(x>=row.x&&x<=row.x+row.w&&y>=row.y&&y<=row.y+row.h){
    if(row.action==='tab'){ st.shopTab=row.arg; st.sel=0; }
    if(row.action==='buy'){ st.sel=row.arg; buy(st,st.shopTab,row.arg); sfx.coin(); }
    return; } }
  if (screen==='game'){
    if (st.phase==='idle') beginCast(st);
    else if (st.phase==='nibble'||st.phase==='bite') strike(st,rnd);
    else if (st.phase==='fight') input.reel=true;
  }
});
addEventListener('pointerup', ()=>{ input.reel=false;
  if (screen==='game' && st.phase==='casting'){ releaseCast(st,rnd); sfx.splash(); } });

// --- loop --------------------------------------------------------------------------
function frame(now){
  const dt = Math.min(0.05,(now-last)/1000); last=now;
  const t = now/1000;
  if (!shot && screen==='game' && !st.paused){
    tickClock(st, dt, rnd);
    if (st.phase==='casting'){ st.castPower += st.castDir*dt*0.85;
      if(st.castPower>=1){st.castPower=1;st.castDir=-1;} if(st.castPower<=0){st.castPower=0;st.castDir=1;} }
    if (st.phase==='waiting'||st.phase==='nibble'||st.phase==='bite'){
      const before=st.phase; tickWaiting(st,dt,rnd);
      if(st.phase==='nibble'&&before!=='nibble') sfx.nibble();
      if(st.phase==='bite'&&before!=='bite'){ sfx.bite(); splash(430+st.bobber.x*760,560,14,'#ffd23e'); } }
    if (st.phase==='fight'){ const before=st.stats.catches;
      tickFight(st,dt,input,rnd);
      if(st.stats.catches>before){ sfx.land(); sparkle(500,520); }
      if(st.phase==='idle'&&st.stats.catches===before) sfx.snap(); }
    gullT-=dt;
    if(gullT<=0){ gullT=55+rnd()*70;
      if(st.water==='gullwater'&&rnd()<0.6){ st.dayStats.gullTax=1; st.gullTax=true;
        awardFeat(st,'The Gull Tax Paid'); sfx.gull();
        say(st,'The gull stole a chip. The Gull Tax is paid. Fish on.'); } }
    saveT+=dt; if(saveT>6){ saveT=0; save(st); }
  }
  for(let i=particles.length-1;i>=0;i--){ const p=particles[i];
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=340*dt; p.life-=dt*1.1;
    if(p.life<=0) particles.splice(i,1); }
  clickRows.length=0;
  drawScene(ctx, st, t, particles);
  drawHUD(ctx, st, t);
  if (screen==='title') drawTitle(ctx, st, t);
  if (screen==='shop') drawShop(ctx, st);
  if (screen==='atlas') drawAtlas(ctx, st);
  if (screen==='ledger') drawLedger(ctx, st);
  if (screen==='help') drawHelp(ctx, st);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__brinebound = { get state(){return st;}, stageShot };
