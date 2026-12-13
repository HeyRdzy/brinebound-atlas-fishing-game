// BRINEBOUND ATLAS — engine: day clock, weather, ripple-reading, tension fights,
// market, contracts, rival, atlas. Pure logic; rendering lives in render.js.
import { WATERS, SPECIES, RODS, LINES, BAITS, WEATHERS, CONTRACT_POOL, FEATS, FIGHTS, DAY_EVENTS } from './data.js';

export const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
export const lerp = (a,b,t)=>a+(b-a)*t;
export function mulberry(seed){ let s=seed>>>0; return ()=>{ s=(s+0x6D2B79F5)>>>0; let t=s;
  t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }

export function newState(seed=1){
  const rnd = mulberry(seed*7919+13);
  return {
    seed, day:1, clock:5.0, // 05:00 dawn to 24:00 midnight
    coins:180, level:1, xp:0,
    water:'gullwater', weather:0, weatherTimer:0,
    rod:0, line:0, bait:0, ownedRods:[0], ownedLines:[0], baitStock:{0:12,1:6,2:4},
    phase:'idle', // idle | casting | waiting | nibble | bite | fight | landed | shop | atlas | contracts | help
    castPower:0, castDir:1, bobber:{x:0.62,y:0.55,depth:2},
    hook:null, tension:0.35, fishDist:1, fightT:0, greenTime:0, fightTime:0,
    creel:[], log:[], atlas:{}, feats:{}, contracts:[], contractDone:{},
    stats:{casts:0,catches:0,misses:0,falseStrikes:0,snaps:0,perfect:0,sold:0,earned:0,biggest:0,streak:0,bestStreak:0},
    dayStats:null, rivalKg:0, rivalName:'Vex Marlowe', event:'', message:'', messageT:0,
    marketMul:1, shopTab:'rods', sel:0, paused:false, muted:false, gullTax:false,
    rndState: seed, msgQueue:[],
  };
}
export function freshDayStats(){ return { catches:0, sold:0, sellValue:0, species:{}, waters:{}, dawn:0, night:0,
  trueBites:0, perfect:0, rare:0, heavy3:0, newSpecies:0, rainFish:0, longFight:0, legendHook:0,
  greenBand:0, market13:0, deep:0, baitSpent:0, snaps:0, kg:0, ninth:0, gullTax:0, page:0 }; }
export function startDay(st, rnd){
  st.clock = 5.0; st.weather = Math.floor(rnd()*WEATHERS.length); st.weatherTimer = 0;
  st.dayStats = freshDayStats(); st.creel = []; st.gullTax = false;
  st.event = DAY_EVENTS[Math.floor(rnd()*DAY_EVENTS.length)];
  st.marketMul = st.event.includes('+20%') ? 1.2 : 1.0;
  st.rivalKg = +(4 + rnd()*14 + st.day*0.7).toFixed(1);
  const pool = [...CONTRACT_POOL]; st.contracts = [];
  for(let i=0;i<3;i++){ const c = pool.splice(Math.floor(rnd()*pool.length),1)[0];
    st.contracts.push({...c, progress:0, done:false}); }
  say(st, `Day ${st.day} — ${st.event}. Vex's target: ${st.rivalKg} kg.`);
}
export function say(st, msg){ st.message = msg; st.messageT = 6; st.log.unshift(`[${fmtClock(st.clock)}] ${msg}`);
  if(st.log.length>60) st.log.length=60; }
export const fmtClock = (h)=>{ const H=Math.floor(h)%24, M=Math.floor((h%1)*60);
  return `${String(H).padStart(2,'0')}:${String(M).padStart(2,'0')}`; };
export const waterOf = (st)=>WATERS.find(w=>w.id===st.water);
export const rodOf = (st)=>RODS[st.rod]; export const lineOf = (st)=>LINES[st.line];
export const baitOf = (st)=>BAITS[st.bait];

export function tickClock(st, dt, rnd){
  if(st.paused) return;
  st.clock += dt * (19/420); // a full dawn-to-midnight day in ~7 real minutes
  st.weatherTimer += dt;
  if(st.weatherTimer > 75){ st.weatherTimer = 0;
    if(rnd() < 0.55){ st.weather = Math.floor(rnd()*WEATHERS.length);
      say(st, `Weather turns: ${WEATHERS[st.weather].name} ${WEATHERS[st.weather].icon}`); } }
  if(st.messageT>0) st.messageT-=dt;
  if(st.clock >= 24){ endDay(st); }
}
export function endDay(st){
  const kg = st.dayStats ? st.dayStats.kg : 0;
  const beat = kg > st.rivalKg;
  say(st, `Midnight. Day ${st.day} ledger: ${st.dayStats.catches} fish, ${kg.toFixed(1)} kg vs Vex ${st.rivalKg} kg — ${beat?'YOU WIN THE DAY':'Vex takes the day'}. Unsold creel spoils.`);
  if(beat){ st.coins += 150; awardFeat(st,'Beat Vex'); }
  st.day++; st.phase='idle'; st.hook=null;
  startDay(st, mulberry(st.seed*131+st.day*17));
}
export function awardFeat(st, name){ const f = FEATS.find(x=>x.name===name);
  if(f && !st.feats[f.id]){ st.feats[f.id]=true; say(st,`★ Feat: ${name}`); st.coins+=25; } }
export function gainXp(st, n){ st.xp += n; const need = st.level*120;
  if(st.xp >= need){ st.xp -= need; st.level++; say(st,`Level ${st.level}! New waters may open (press 1-9,0,-,= to travel).`); } }

// --- casting & ripple reading -------------------------------------------------
export function beginCast(st){ if(st.phase!=='idle') return false;
  if((st.baitStock[st.bait]||0) <= 0){ say(st,`Out of ${baitOf(st).name}! Buy bait in the shop (S) or switch bait (B).`); return false; }
  st.phase='casting'; st.castPower=0; st.castDir=1; return true; }
export function releaseCast(st, rnd){
  const w = waterOf(st); const power = st.castPower;
  st.baitStock[st.bait]--; st.stats.casts++;
  const dist = 0.35 + power*0.55; // 0.35..0.90 of the water width
  st.bobber = { x:dist, y:0.52+power*0.3, depth:+(lerp(w.depth[0],w.depth[1],power)).toFixed(1) };
  st.phase='waiting'; st.waitT = 0; st.hook = rollHook(st, rnd, power);
  say(st, `Cast ${Math.round(power*100)}% — bait at ${st.bobber.depth} m in ${w.name}. Read the ripple…`);
  if(st.water==='ninth' && st.clock>=23) st.dayStats.ninth=1;
  checkContracts(st);
}
export function rollHook(st, rnd, power){
  const w = waterOf(st); const bait = baitOf(st); const hour = st.clock;
  const pool = SPECIES[st.water].map(s=>{
    let weight = [46,26,14,7,2.2][s.rarity];
    if(s.bait===bait.kind) weight *= 3.2; else if(bait.kind==='lure') weight *= 1.4;
    const [h0,h1] = s.hours; const active = h1>h0 ? (hour>=h0&&hour<h1) : true;
    if(!active) weight *= 0.12;
    if(power>0.72 && s.rarity>=2) weight *= 1.8;       // deep casts reach rare fish
    if(power<0.3 && s.rarity>=3) weight *= 0.25;
    weight *= WEATHERS[st.weather].bite;
    if(st.weather>=3 && s.rarity>=2) weight *= 1.5;    // storms stir the big ones
    return {s, weight};
  });
  let total = pool.reduce((a,p)=>a+p.weight,0), r = rnd()*total, pick = pool[0].s;
  for(const p of pool){ r-=p.weight; if(r<=0){ pick=p.s; break; } }
  const kg = +(pick.minKg + Math.pow(rnd(),1.6)*(pick.maxKg-pick.minKg)).toFixed(2);
  const nibbles = 1 + Math.floor(rnd()*3); // false nibbles before the true bite
  return { species:pick, kg, nibbles, nibbleIdx:0, timer: 1.2+rnd()*2.6, state:'waiting',
           fight: FIGHTS[pick.fight], runT:0, running:false, perfectWindow:0 };
}
export function tickWaiting(st, dt, rnd){
  const h = st.hook; if(!h) { st.phase='idle'; return; }
  h.timer -= dt;
  if(h.state==='waiting' && h.timer<=0){
    if(h.nibbleIdx < h.nibbles){ h.state='nibble'; h.timer = 0.55; st.phase='nibble'; }
    else { h.state='bite'; h.timer = 0.85; h.perfectWindow = 0.32; st.phase='bite';
      say(st,'TRUE BITE — strike NOW (Space)!'); }
  } else if(h.state==='nibble' && h.timer<=0){ h.nibbleIdx++; h.state='waiting';
    h.timer = 0.9+rnd()*2.2; st.phase='waiting'; }
  else if(h.state==='bite' && h.timer<=0){ // missed the window
    st.stats.misses++; st.stats.streak=0; say(st,`Too slow — the ${h.species.name} spat the hook.`);
    st.hook=null; st.phase='idle'; }
}
export function strike(st, rnd){
  const h = st.hook; if(!h) return;
  if(st.phase==='nibble'){ st.stats.falseStrikes++; st.stats.streak=0;
    say(st,`False strike! That was a nibble — ${h.species.name} family telegraphs first. Bait lost.`);
    st.hook=null; st.phase='idle'; return; }
  if(st.phase!=='bite') return;
  const perfect = h.timer > 0.85-h.perfectWindow;
  h.perfect = perfect; st.phase='fight'; st.tension=0.35; st.fishDist=1; st.fightT=0;
  st.greenTime=0; st.fightTime=0; h.runT=0.6; h.running=false;
  st.dayStats.trueBites++; if(perfect){ st.stats.perfect++; st.dayStats.perfect++; awardFeat(st,'Perfect Strike'); }
  if(h.species.rarity===4){ st.dayStats.legendHook=1; say(st,`LEGEND HOOKED: ${h.species.name} (${h.kg} kg)!`); }
  else say(st,`${perfect?'PERFECT STRIKE! ':''}Hooked: ${h.species.name} — ${h.kg} kg, ${h.fight.label} pattern.`);
  checkContracts(st);
}
// --- tension fight -------------------------------------------------------------
export function tickFight(st, dt, input, rnd){
  const h = st.hook; if(!h){ st.phase='idle'; return; }
  st.fightTime += dt; h.runT -= dt;
  if(h.runT<=0){ h.running = !h.running;
    const [a,b] = h.running ? h.fight.run : h.fight.rest;
    h.runT = a + rnd()*(b-a); }
  const rod = rodOf(st), line = lineOf(st);
  const fishPull = (h.running?1:0.25) * h.fight.power * (0.35 + h.kg/14);
  let dT = fishPull*0.34*dt;
  if(input.reel){ dT += 0.42*dt/rod.control; st.fishDist -= dt*0.27*rod.power*(h.running?0.25:1); }
  else { dT -= 0.62*dt; st.fishDist += dt*0.03*(h.running?1.6:0.4); }
  if(input.slack){ dT -= 1.5*dt; st.fishDist += dt*0.05; }
  st.tension = clamp(st.tension + dT, 0, 1.15);
  if(st.tension>=0.3 && st.tension<=0.72) st.greenTime += dt;
  const strain = st.tension * (h.kg*1.6) / line.kg;
  if(st.tension>=1.0 || strain>1.35){ st.stats.snaps++; st.dayStats.snaps++; st.stats.streak=0;
    say(st,`LINE SNAP! ${h.species.name} (${h.kg} kg) broke the ${line.name}. Slack off during ${h.fight.label} runs.`);
    st.hook=null; st.phase='idle'; return; }
  if(st.fishDist<=0){ landFish(st); return; }
  if(st.fishDist>1.25){ st.stats.misses++; say(st,`It shook free — too much slack for a ${h.fight.label}.`);
    st.hook=null; st.phase='idle'; }
}
export function landFish(st){
  const h = st.hook, s = h.species, d = st.dayStats;
  const price = fishPrice(st, s, h.kg);
  const entry = { name:s.name, kg:h.kg, price, rarity:s.rarity, water:st.water, hour:fmtClock(st.clock) };
  st.creel.push(entry); st.stats.catches++; st.stats.streak++;
  st.stats.bestStreak = Math.max(st.stats.bestStreak, st.stats.streak);
  st.stats.biggest = Math.max(st.stats.biggest, h.kg);
  d.catches++; d.kg = +(d.kg+h.kg).toFixed(2); d.species[s.name]=1; d.waters[st.water]=1;
  if(st.clock<8) d.dawn++; if(st.clock>=20) d.night++;
  if(s.rarity>=2) d.rare++; if(h.kg>3) d.heavy3++;
  if(st.weather>=2 && st.weather<=5 && st.weather!==4) d.rainFish++;
  if(st.fightTime>12) d.longFight++;
  if(st.bobber.depth>15) d.deep++;
  if(st.fightTime>0 && st.greenTime/st.fightTime>0.92) d.greenBand++;
  const key = `${st.water}:${s.name}`;
  if(!st.atlas[key]){ st.atlas[key]={kg:h.kg, day:st.day}; d.newSpecies++;
    say(st,`NEW ATLAS ENTRY: ${s.name} (${h.kg} kg) — worth ~${price} coins. Creel: ${st.creel.length} fish.`);
    const page = SPECIES[st.water].every(x=>st.atlas[`${st.water}:${x.name}`]);
    if(page){ d.page=1; awardFeat(st,'One Full Page'); }
  } else { if(h.kg>st.atlas[key].kg) st.atlas[key].kg=h.kg;
    say(st,`Landed ${s.name} — ${h.kg} kg, ~${price} coins. Creel: ${st.creel.length} fish, ${d.kg} kg today.`); }
  gainXp(st, 8 + s.rarity*10 + Math.floor(h.kg));
  if(st.stats.catches===1) awardFeat(st,'First Catch');
  if(st.stats.catches===10) awardFeat(st,'Ten Fish');
  if(st.stats.catches===50) awardFeat(st,'Fifty Fish');
  if(s.rarity===2) awardFeat(st,'First Rare'); if(s.rarity===3) awardFeat(st,'First Epic');
  if(s.rarity===4) awardFeat(st,'First Legend');
  if(h.kg>=10) awardFeat(st,'10 kg Fish'); if(h.kg>=25) awardFeat(st,'25 kg Fish');
  const atlasN = Object.keys(st.atlas).length;
  if(atlasN>=10) awardFeat(st,'Atlas: 10 Species'); if(atlasN>=25) awardFeat(st,'Atlas: 25 Species');
  if(atlasN>=50) awardFeat(st,'Atlas: 50 Species'); if(atlasN>=96) awardFeat(st,'Atlas: 96 Species');
  st.hook=null; st.phase='idle'; checkContracts(st);
}
export function fishPrice(st, s, kg){
  const hourMul = (st.clock<9||st.clock>19) ? 1.15 : 1.0; // dawn/night premium
  return Math.max(1, Math.round(s.price * (0.5+kg/Math.max(0.2,s.maxKg)) *
    WEATHERS[st.weather].price * st.marketMul * hourMul));
}
export function sellCreel(st){
  if(!st.creel.length){ say(st,'Creel is empty — Marta cannot buy stories.'); return 0; }
  let total=0; for(const f of st.creel){ total+=f.price;
    if(f.price >= 1.3* (SPECIES[f.water].find(s=>s.name===f.name)?.price||f.price)) st.dayStats.market13=1; }
  st.coins += total; st.stats.sold += st.creel.length; st.stats.earned += total;
  st.dayStats.sold += st.creel.length; st.dayStats.sellValue += total;
  say(st,`Sold ${st.creel.length} fish to Marta for ${total} coins. Balance: ${st.coins}.`);
  st.creel=[]; if(st.stats.earned>=1000) awardFeat(st,'1000 Coins Earned');
  checkContracts(st); return total;
}
// --- contracts ------------------------------------------------------------------
export function contractProgress(st, c){
  const d = st.dayStats; if(!d) return 0;
  switch(c.kind){
    case 'sell': return d.sold; case 'rare': return d.rare; case 'truebite': return d.trueBites;
    case 'heavy3': return d.heavy3; case 'newspecies': return d.newSpecies;
    case 'sellvalue': return d.sellValue; case 'dawn': return d.dawn; case 'night': return d.night;
    case 'clean': return d.snaps===0 ? d.catches : 0; case 'perfect': return d.perfect;
    case 'rainfish': return d.rainFish; case 'longfight': return d.longFight;
    case 'variety': return Object.keys(d.species).length; case 'legendhook': return d.legendHook;
    case 'twowaters': return Object.keys(d.waters).length; case 'baitsaver': return d.baitSpent<30?d.catches:0;
    case 'greenband': return d.greenBand; case 'gulltax': return d.gullTax;
    case 'market': return d.market13; case 'deep': return d.deep;
    case 'streak5': return st.stats.bestStreak>=5?1:st.stats.streak;
    case 'page': return d.page; case 'rival': return d.kg>st.rivalKg?1:0; case 'ninth': return d.ninth;
    default: return 0;
  }
}
export function checkContracts(st){
  for(const c of st.contracts){ if(c.done) continue;
    c.progress = contractProgress(st,c);
    if(c.progress >= c.goal){ c.done=true; st.coins += c.reward;
      say(st,`CONTRACT DONE: ${c.name} (+${c.reward} coins)`); gainXp(st,30); } }
}
// --- shop / travel ----------------------------------------------------------------
export function buy(st, tab, idx){
  if(tab==='rods'){ const r=RODS[idx]; if(st.ownedRods.includes(idx)){ st.rod=idx; say(st,`Equipped ${r.name}.`); return; }
    if(st.coins<r.price){ say(st,`Need ${r.price} coins for ${r.name} (have ${st.coins}).`); return; }
    st.coins-=r.price; st.ownedRods.push(idx); st.rod=idx; say(st,`Bought ${r.name} — power x${r.power}, control x${r.control}.`); }
  else if(tab==='lines'){ const l=LINES[idx]; if(st.ownedLines.includes(idx)){ st.line=idx; say(st,`Spooled ${l.name}.`); return; }
    if(st.coins<l.price){ say(st,`Need ${l.price} coins for ${l.name}.`); return; }
    st.coins-=l.price; st.ownedLines.push(idx); st.line=idx; say(st,`Bought ${l.name} (holds ${l.kg} kg strain).`); }
  else if(tab==='baits'){ const b=BAITS[idx]; const pack=10, cost=b.price*pack;
    if(st.coins<cost){ say(st,`Need ${cost} coins for 10x ${b.name}.`); return; }
    st.coins-=cost; st.baitStock[idx]=(st.baitStock[idx]||0)+pack; st.bait=idx;
    st.dayStats.baitSpent+=cost; say(st,`Bought 10x ${b.name}. Stock: ${st.baitStock[idx]}.`); }
  else if(tab==='travel'){ const w=WATERS[idx];
    if(st.level<w.unlock){ say(st,`${w.name} needs level ${w.unlock} (you are ${st.level}).`); return; }
    if(st.water===w.id){ say(st,`Already at ${w.name}.`); return; }
    if(st.coins<w.fee){ say(st,`Boat fee to ${w.name} is ${w.fee} coins.`); return; }
    st.coins-=w.fee; st.water=w.id; st.phase='idle'; st.hook=null;
    say(st,`Travelled to ${w.name} (${w.fee} coins). ${w.note}`); }
}
export function save(st){ try{ localStorage.setItem('brinebound', JSON.stringify(
  {...st, hook:null, phase:'idle', rndState:st.seed})); }catch(e){} }
export function load(){ try{ const raw=localStorage.getItem('brinebound');
  if(!raw) return null; const st=JSON.parse(raw); st.hook=null; st.phase='idle'; return st; }catch(e){ return null; } }
