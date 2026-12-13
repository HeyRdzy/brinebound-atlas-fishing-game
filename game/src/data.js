// BRINEBOUND ATLAS — data tables. 12 waters x 8 species = 96 species, 8 legends,
// 44 pieces of gear, 24 contracts, 36 feats, 6 harbour folk + 1 rival.
export const WATERS = [
  { id:'gullwater', name:'Gullwater Pier', kind:'pier', unlock:1, depth:[1,6], fee:0,
    sky:['#f7c873','#f2e3b3'], water:['#2e7d8c','#175263'], land:'#8a6a45', note:'Home water. Gulls steal chips, not fish.' },
  { id:'sorrel', name:'Lake Sorrel', kind:'lake', unlock:1, depth:[2,9], fee:0,
    sky:['#a8d8ea','#e8f4d8'], water:['#3a9a7c','#1d5c46'], land:'#4a7c3a', note:'Reed beds, dragonflies, patient perch.' },
  { id:'bramble', name:'Bramble Creek', kind:'river', unlock:2, depth:[1,4], fee:15,
    sky:['#cfe8b8','#f4ecd0'], water:['#5aa469','#2e5c3a'], land:'#5c7a3a', note:'Fast riffles. Trout hold behind every stone.' },
  { id:'saltmarsh', name:'Saltmarsh Flats', kind:'marsh', unlock:3, depth:[1,5], fee:25,
    sky:['#f2d5a0','#e8e0c0'], water:['#7a9a6a','#445c38'], land:'#9a8a5a', note:'Tide writes and erases the map twice a day.' },
  { id:'glassmere', name:'Glassmere', kind:'lake', unlock:4, depth:[4,18], fee:40,
    sky:['#b8d4f0','#eef4fa'], water:['#4a8ab8','#22486a'], land:'#6a8a9a', note:'So clear the fish watch you back.' },
  { id:'ember', name:'Embermere', kind:'volcanic', unlock:5, depth:[3,14], fee:60,
    sky:['#f0a868','#f7d8a8'], water:['#b85c38','#6a2e1a'], land:'#4a3430', note:'Warm springs. Fish with ash-grey backs.' },
  { id:'moonwake', name:'Moonwake Bay', kind:'bay', unlock:6, depth:[5,22], fee:85,
    sky:['#2a3a6a','#7a8ab8'], water:['#2a4a7c','#14243e'], land:'#3a3a4a', note:'Bioluminescent plankton. Every ripple glows.' },
  { id:'frostfall', name:'Frostfall Fjord', kind:'fjord', unlock:7, depth:[6,30], fee:110,
    sky:['#d8ecf4','#f4fafc'], water:['#5a9ab8','#2a5a74'], land:'#cfe0e8', note:'Ice shelves calve without asking permission.' },
  { id:'drowned', name:'The Drowned Orchard', kind:'flooded', unlock:8, depth:[2,11], fee:140,
    sky:['#a8c8a8','#e4ecd4'], water:['#4a7c5c','#26422f'], land:'#5c6a44', note:'Apple trees standing in floodwater since 1962.' },
  { id:'wreck', name:'Widow\'s Wreck', kind:'wreck', unlock:9, depth:[9,34], fee:180,
    sky:['#8aa8c0','#d8e2e8'], water:['#38607c','#1a3446'], land:'#5a5a5a', note:'A brigantine on the bottom. Grouper in the hold.' },
  { id:'aurora', name:'Aurora Reach', kind:'arctic', unlock:10, depth:[8,40], fee:230,
    sky:['#14243e','#2a5c4a'], water:['#1d4a5c','#0e2836'], land:'#d8e8ec', note:'Sky-fire nights. Char that glow faint green.' },
  { id:'ninth', name:'The Ninth Deep', kind:'abyss', unlock:12, depth:[20,80], fee:320,
    sky:['#0a1428','#1a2c4a'], water:['#12283e','#060f1c'], land:'#22262e', note:'No bottom on the chart. Something down there knocks.' },
];
// species rows: [name, rarity 0-4, minKg, maxKg, basePrice, fightPattern, baitAffinity, activeHours]
const S = (rows) => rows.map(r => ({ name:r[0], rarity:r[1], minKg:r[2], maxKg:r[3], price:r[4], fight:r[5], bait:r[6], hours:r[7] }));
export const SPECIES = {
  gullwater: S([
    ['Pier Sprat',0,0.05,0.3,3,'dart','worm',[5,23]],['Gullwater Mullet',0,0.2,1.1,6,'steady','bread',[6,20]],
    ['Chip-Thief Bream',1,0.3,1.6,11,'shake','bread',[7,19]],['Harbour Pollack',1,0.4,2.4,14,'surge','shrimp',[5,22]],
    ['Rusty Wrasse',1,0.2,0.9,16,'dive','crab',[8,18]],['Lantern Sardine',2,0.08,0.4,26,'dart','glowworm',[19,24]],
    ['Old Mooring Cod',2,1.2,5.5,38,'steady','squid',[5,24]],['The Piermaster',4,6,14,240,'surge','squid',[20,24]]]),
  sorrel: S([
    ['Sorrel Roach',0,0.1,0.7,4,'steady','worm',[6,20]],['Reed Perch',0,0.15,1.0,7,'dart','worm',[6,21]],
    ['Dragonfly Dace',1,0.08,0.5,12,'dart','fly',[9,18]],['Mud Tench',1,0.5,2.8,15,'dive','corn',[5,10]],
    ['Pike of the Reeds',2,1.0,6.5,34,'surge','lure',[6,12]],['Mirror Carp',2,1.5,9.0,42,'steady','corn',[5,24]],
    ['Ghost Koi',3,0.8,3.2,95,'shake','bread',[17,21]],['Sorrel Sturgeon',3,4,18,160,'dive','worm',[5,8]]]),
  bramble: S([
    ['Riffle Minnow',0,0.03,0.2,3,'dart','fly',[7,19]],['Bramble Trout',1,0.2,1.4,18,'shake','fly',[6,20]],
    ['Stone Loach',0,0.05,0.35,5,'dive','worm',[8,18]],['Grayling of the Ford',2,0.3,1.8,30,'dart','fly',[9,17]],
    ['Kingfisher Chub',1,0.4,2.2,16,'steady','bread',[7,19]],['Blackberry Barbel',2,0.8,4.5,36,'surge','worm',[18,24]],
    ['Salmon Parr',2,0.1,0.6,28,'dart','shrimp',[6,14]],['The Fordkeeper',4,3,9,260,'surge','lure',[5,7]]]),
  saltmarsh: S([
    ['Marsh Goby',0,0.04,0.25,4,'dive','worm',[6,20]],['Tidepool Blenny',0,0.05,0.3,5,'dart','shrimp',[8,18]],
    ['Saltmarsh Bass',2,0.6,4.2,40,'surge','lure',[5,9]],['Mudskipper Royal',1,0.1,0.5,14,'shake','crab',[10,16]],
    ['Eel of the Channels',2,0.4,2.6,32,'shake','worm',[19,24]],['Glass Shrimp Eater',1,0.15,0.8,13,'dart','shrimp',[7,19]],
    ['Flounder of the Flats',1,0.3,1.9,19,'dive','worm',[6,22]],['The Tide Clerk',3,1.5,5.0,130,'steady','crab',[5,6]]]),
  glassmere: S([
    ['Glass Minnow',0,0.02,0.15,6,'dart','fly',[8,18]],['Clearwater Char',2,0.4,2.6,44,'surge','lure',[6,20]],
    ['Mirror Pike',2,1.2,7.5,48,'surge','lure',[7,13]],['Deep Perch',1,0.3,1.8,17,'dive','worm',[9,19]],
    ['Whitefish of Glassmere',1,0.4,2.0,21,'steady','corn',[6,18]],['Sapphire Trout',3,0.5,3.0,110,'shake','fly',[16,20]],
    ['Old Glass Carp',2,2.0,11,58,'steady','bread',[5,24]],['The Window Fish',4,2,6,300,'dart','glowworm',[21,24]]]),
  ember: S([
    ['Ash Guppy',0,0.03,0.2,7,'dart','worm',[7,21]],['Ember Cichlid',1,0.2,1.1,22,'shake','shrimp',[8,20]],
    ['Sulphur Catfish',2,0.8,5.0,46,'dive','squid',[18,24]],['Obsidian Barb',1,0.1,0.6,19,'dart','fly',[9,18]],
    ['Hot-Spring Koi',3,0.6,2.8,120,'steady','bread',[6,10]],['Basalt Bass',2,0.7,4.8,52,'surge','lure',[6,21]],
    ['Steam Eel',2,0.5,3.4,55,'shake','worm',[19,24]],['The Furnace Heart',4,5,16,380,'dive','crab',[22,24]]]),
  moonwake: S([
    ['Moon Sardine',0,0.05,0.35,8,'dart','glowworm',[19,24]],['Plankton Herring',0,0.1,0.6,9,'steady','shrimp',[18,24]],
    ['Silver Moonfish',2,0.3,1.6,50,'dart','glowworm',[20,24]],['Bay Tarpon',3,2.5,14,150,'surge','lure',[19,23]],
    ['Night Mackerel',1,0.3,1.8,20,'surge','shrimp',[18,24]],['Glowfin Snapper',2,0.6,3.6,57,'shake','squid',[19,24]],
    ['Eclipse Ray',3,3,12,175,'dive','crab',[21,24]],['The Moonwake Widow',4,8,24,450,'surge','squid',[23,24]]]),
  frostfall: S([
    ['Fjord Sprat',0,0.04,0.3,6,'dart','shrimp',[7,19]],['Ice Cod',1,0.8,4.5,26,'steady','squid',[6,22]],
    ['Frostfall Halibut',3,4,22,190,'dive','squid',[8,18]],['Glacier Char',2,0.5,3.2,54,'surge','lure',[6,20]],
    ['Snow Crab Cousin',1,0.2,1.0,18,'dive','crab',[9,17]],['Wolf Fish of the Shelf',2,1.5,8.0,63,'shake','crab',[7,21]],
    ['Blue Ling',2,1.0,6.0,49,'steady','squid',[5,24]],['The Calving King',4,10,30,520,'dive','squid',[5,7]]]),
  drowned: S([
    ['Orchard Roach',0,0.1,0.8,7,'steady','bread',[7,20]],['Cider Carp',2,1.8,10,66,'steady','corn',[6,22]],
    ['Blossom Bream',1,0.4,2.0,20,'shake','bread',[8,19]],['Root Pike',2,1.4,8.0,59,'surge','lure',[6,12]],
    ['Apple Eel',1,0.3,1.7,23,'shake','worm',[18,24]],['Flood Tench',1,0.6,3.0,24,'dive','corn',[5,11]],
    ['Golden Russet Koi',3,0.9,3.6,140,'dart','bread',[16,20]],['The Orchard Keeper',4,4,13,410,'steady','corn',[5,6]]]),
  wreck: S([
    ['Wreck Goby',0,0.05,0.3,9,'dive','shrimp',[8,20]],['Hold Grouper',3,3,16,210,'dive','crab',[7,21]],
    ['Cannonball Snapper',2,0.8,4.6,68,'shake','squid',[8,22]],['Brass Wrasse',1,0.3,1.4,25,'dart','crab',[9,18]],
    ['Anchor Moray',2,1.2,6.5,74,'shake','squid',[19,24]],['Sailcloth Ray',2,2,9,82,'dive','crab',[10,20]],
    ['Powder-Magazine Cod',2,1.5,7.0,71,'steady','squid',[6,23]],['Captain Widow\'s Prize',4,12,36,650,'surge','squid',[22,24]]]),
  aurora: S([
    ['Aurora Char',2,0.4,2.8,78,'surge','glowworm',[19,24]],['Sky-Fire Salmon',3,1.5,8.5,165,'surge','lure',[18,23]],
    ['Green-Glow Grayling',1,0.2,1.2,29,'dart','fly',[17,22]],['Polar Cod',1,0.5,3.0,27,'steady','shrimp',[7,21]],
    ['Icecap Trout',2,0.5,3.4,69,'shake','fly',[8,19]],['Northern Pike Aurora',2,1.6,9.5,76,'surge','lure',[6,14]],
    ['White Sturgeon North',3,5,24,230,'dive','worm',[5,9]],['The Sky-Fire Matriarch',4,9,28,720,'surge','glowworm',[23,24]]]),
  ninth: S([
    ['Lanternfish of the Ninth',1,0.05,0.4,34,'dart','glowworm',[5,24]],['Knocking Cod',2,1.0,5.5,88,'steady','squid',[5,24]],
    ['Abyssal Grenadier',2,0.8,4.8,94,'dive','squid',[5,24]],['Glass Squid Hunter',3,0.6,3.0,180,'dart','glowworm',[20,24]],
    ['Oarfish Herald',3,6,30,260,'shake','squid',[21,24]],['Black Swallower',2,0.3,1.5,92,'dive','shrimp',[5,24]],
    ['Coelacanth of the Chart',4,8,26,800,'steady','crab',[22,24]],['WHAT KNOCKS BELOW',4,20,90,1500,'surge','squid',[23,24]]]),
};
export const RARITY = ['Common','Uncommon','Rare','Epic','Legend'];
export const RARITY_COL = ['#b8c4c8','#7fd08a','#5ab8e8','#c07fe8','#f2c14e'];
export const FIGHTS = {
  dart:   { label:'Darter',  desc:'short fast runs; reel in the pauses', run:[0.5,0.9], rest:[0.7,1.2], power:0.8 },
  steady: { label:'Steady',  desc:'constant pull; keep tension mid-band', run:[1.4,2.2], rest:[0.4,0.8], power:1.0 },
  shake:  { label:'Shaker',  desc:'head-shakes spike tension; slack off fast', run:[0.8,1.3], rest:[0.5,0.9], power:1.15 },
  surge:  { label:'Surger',  desc:'long surges; never reel against a surge', run:[1.8,3.0], rest:[0.9,1.6], power:1.35 },
  dive:   { label:'Diver',   desc:'dives deep; lift with steady pressure', run:[1.1,1.8], rest:[0.6,1.0], power:1.2 },
};
// ripple-reading: each family telegraphs differently before the true bite
export const RIPPLES = {
  dart:'two quick rings, then stillness', steady:'one slow widening ring',
  shake:'a trembling cluster of small rings', surge:'a bow-wave, then a deep swirl',
  dive:'rings sink and darken at the centre',
};
export const RODS = [
  ['Bamboo Switch',0,1.0,1.0],['Gullwater Glass',60,1.15,1.1],['Sorrel Carbon',140,1.3,1.2],
  ['Bramble Fly Rod',260,1.45,1.3],['Saltmarsh Surf',420,1.6,1.45],['Glassmere Precision',650,1.8,1.6],
  ['Ember Forged',950,2.0,1.8],['Moonwake Silver',1350,2.25,2.0],['Frostfall Ice Rod',1850,2.5,2.25],
  ['Orchard Heartwood',2450,2.8,2.5],['Widow\'s Mast',3200,3.1,2.8],['Ninth-Deep Abyssal',4500,3.6,3.2],
].map(r=>({name:r[0],price:r[1],power:r[2],control:r[3]}));
export const LINES = [
  ['Twine 2kg',0,2],['Nylon 4kg',35,4],['Fluoro 7kg',90,7],['Braid 12kg',190,12],
  ['Spider Silk 18kg',340,18],['Kevlar 26kg',560,26],['Titanium Leader 40kg',900,40],['Abyssal Cable 70kg',1600,70],
].map(r=>({name:r[0],price:r[1],kg:r[2]}));
export const BAITS = [
  ['Earthworm','worm',2],['Bread Crust','bread',2],['Sweetcorn','corn',3],['Harbour Shrimp','shrimp',5],
  ['Shore Crab','crab',7],['Squid Strip','squid',8],['Dry Fly','fly',6],['Glowworm','glowworm',10],
  ['Brass Spoon Lure','lure',12],['Bloodworm','worm',6],['Cheese Paste','bread',5],['Tiger Nut','corn',8],
  ['Prawn Tail','shrimp',9],['Hermit Crab','crab',12],['Whole Squid','squid',16],['Moon Moth','glowworm',18],
].map(r=>({name:r[0],kind:r[1],price:r[2]}));
export const WEATHERS = [
  {name:'Clear',icon:'☀',bite:1.0,price:1.0},{name:'Overcast',icon:'☁',bite:1.15,price:1.0},
  {name:'Drizzle',icon:'🌦',bite:1.3,price:1.05},{name:'Downpour',icon:'🌧',bite:0.8,price:1.15},
  {name:'Sea Fog',icon:'🌫',bite:1.2,price:1.1},{name:'Storm Front',icon:'⛈',bite:0.65,price:1.35},
];
export const NPCS = [
  {name:'Marta the Fishmonger',role:'market',line:'"Fresh fish, fair prices. Yesterday\'s catch is a story, not stock."'},
  {name:'Old Fenwick',role:'lore',line:'"Read the ripple, child. The ring tells you who is knocking."'},
  {name:'Pippa Gearwright',role:'shop',line:'"A rod is a promise. A line is the part that breaks it."'},
  {name:'Captain Widow',role:'contracts',line:'"I buy what the harbour cannot name. Bring me legends."'},
  {name:'Brother Anselm',role:'journal',line:'"Ninety-six species. I have seen ninety-one. The rest keep me humble."'},
  {name:'The Gull (unpaid)',role:'thief',line:'"Scree. (It has eaten three of your chips this week.)"'},
];
export const RIVAL = { name:'Vex Marlowe', line:'"Nice ripple-reading. Shame about the tension."' };
export const CONTRACT_POOL = [
  ['Marta\'s Morning Order','Sell 5 fish before noon',5,'sell',120],['The Widow\'s Curiosity','Land any Rare-or-better fish',1,'rare',200],
  ['Fenwick\'s Lesson','Hook 3 fish on the true bite (no false strikes)',3,'truebite',150],
  ['Pippa\'s Field Test','Land a fish over 3 kg',1,'heavy3',180],['Anselm\'s Atlas','Record 2 new species in the Atlas',2,'newspecies',220],
  ['Harbour Supper','Sell fish worth 300 coins in one day',300,'sellvalue',250],
  ['Dawn Patrol','Land 3 fish before 08:00',3,'dawn',160],['Night Ledger','Land 3 fish after 20:00',3,'night',190],
  ['Clean Hands','Land 4 fish without a line snap',4,'clean',170],['Perfect Strikes','Land 2 fish with PERFECT strike timing',2,'perfect',240],
  ['Heavy Weather','Land a fish during rain or storm',1,'rainfish',210],['The Long Fight','Win a fight lasting over 12 seconds',1,'longfight',230],
  ['Species Sampler','Land 4 different species in one day',4,'variety',200],['Legend Hunter','Hook a Legend (land it or lose it trying)',1,'legendhook',300],
  ['Two Waters','Land fish in 2 different waters today',2,'twowaters',180],['Bait Saver','Land 5 fish spending under 30 coins on bait',5,'baitsaver',150],
  ['Tension Master','Win a fight never leaving the green band',1,'greenband',260],
  ['The Gull Tax','Lose a chip to the gull, then land a fish anyway',1,'gulltax',90],
  ['Market Timing','Sell one fish at 1.3x price or better',1,'market',170],['Deep Water','Land a fish from deeper than 15 m',1,'deep',220],
  ['Streak of Five','Land 5 fish in a row without a miss',5,'streak5',280],['Atlas Page','Complete one water\'s 8 species',1,'page',500],
  ['Vex\'s Challenge','Beat Vex\'s daily weight total',1,'rival',320],['The Ninth Knock','Cast in The Ninth Deep after 23:00',1,'ninth',400],
].map(r=>({name:r[0],desc:r[1],goal:r[2],kind:r[3],reward:r[4]}));
export const FEATS = [
  'First Cast','First Catch','Ten Fish','Fifty Fish','Two Hundred Fish','First Rare','First Epic','First Legend',
  'Atlas: 10 Species','Atlas: 25 Species','Atlas: 50 Species','Atlas: 96 Species','One Full Page','Six Full Pages',
  'Perfect Strike','Ten Perfect Strikes','No False Strikes (day)','Line Never Snapped (day)','10 kg Fish','25 kg Fish',
  '50 kg Fish','1000 Coins Earned','10000 Coins Earned','All 12 Waters Visited','Fished in a Storm','Fished in Fog',
  'Dawn Catch','Midnight Catch','Beat Vex','Beat Vex 5 Days','10 Contracts Done','24 Contracts Done',
  'Own 6 Rods','Own All 12 Rods','The Gull Tax Paid','What Knocks Below, Landed',
].map((name,i)=>({id:i,name}));
export const DAY_EVENTS = [
  'Market bell: prices +20% until noon','Gull convention on the pier (chips at risk)',
  'Fenwick is telling the 1962 flood story again','Marta needs stock: sell prices up',
  'Pippa restocked glowworms','Vex was seen practising tension drills at dawn',
  'Anselm left a page of the Atlas open at the legends','Tide is making: deep fish rise',
];
export const speciesOf = (waterId) => SPECIES[waterId] || [];
export const ALL_SPECIES = WATERS.flatMap(w => speciesOf(w.id).map(s => ({...s, water:w.id, waterName:w.name})));
