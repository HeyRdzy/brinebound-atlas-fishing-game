[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/HeyRdzy/brinebound-atlas-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/HeyRdzy/brinebound-atlas-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# BRINEBOUND ATLAS — 12 Waters, 96 Species, 8 Legends: Read the Ripple, Fight the Tension

Entry for the [make.fun bounty "Make the best fishing game"](https://make.fun/bounty/best-fishing-game-20261213-1200).
Runs offline in a desktop browser from static files (`game/index.html`), keyboard + mouse, no network requests.

**The hook — ripple-reading.** Every fish family telegraphs before it bites: Darters show two
quick rings, Steady fish one slow widening ring, Shakers a trembling cluster, Surgers a bow-wave
then a deep swirl, Divers rings that sink and darken. Small rings are nibbles — strike early and
you lose the bait. Wait for the gold TRUE BITE and strike inside the gold window for a PERFECT
hook, then fight the tension: reel with SPACE, slack with SHIFT, keep the needle in the green
band, never reel against a surge, or the line snaps.

## Systems

- **12 waters** — Gullwater Pier, Lake Sorrel, Bramble Creek, Saltmarsh Flats, Glassmere,
  Embermere, Moonwake Bay, Frostfall Fjord, The Drowned Orchard, Widow's Wreck, Aurora Reach,
  The Ninth Deep — each with its own palette, depth range, boat fee, level gate and 8 species.
- **96 species** (12 × 8), five rarities, eight named Legends from The Piermaster to
  WHAT KNOCKS BELOW; every species has weight range, price, bait affinity, active hours and one
  of 5 fight patterns (Darter / Steady / Shaker / Surger / Diver).
- **44 pieces of gear** — 12 rods (power/control), 8 lines (strain in kg), 16 baits (6 feeder
  kinds); Pippa's shop also sells boat travel to all 12 waters.
- **A full harbour day** — 05:00 dawn to 24:00 midnight in ~7 minutes, 6 weathers that change
  bite rates and market prices, dawn/night/storm price premiums, daily harbour events.
- **24 contracts** (3 drawn daily, paid on completion), **36 feats**, a creel you sell to Marta
  the Fishmonger, and rival **Vex Marlowe's** daily weight total to beat.
- **The Atlas** — a 96-species journal across 12 pages; complete a page, chase the legends
  Brother Anselm has never seen. Six harbour folk, one unpaid gull (chip thief).
- **Feel** — animated water, sun/moon paths, aurora and bioluminescence, rain/fog, lantern
  glow at dusk, bending rod, splash particles, WebAudio synth SFX (no audio files), auto-save.

## Controls

SPACE hold/release cast · SPACE strike · hold SPACE reel · SHIFT slack · B next bait ·
S shop · A atlas · C contracts/ledger · M sell creel · 1–9,0,-,= travel · H help · P pause.
Mouse: click to cast/strike/reel, click shop rows and tabs.

## Files

`game/` is the playable game (`index.html` + `src/data.js|engine.js|render.js|ui.js|main.js`);
`main.ts` hands it in with the vendored `vendor/makefun-game.ts` dossier builder;
`screenshots/` holds 4 staged renders of the game's own code (`?shot=cover|fight|atlas|shop`).
Serve locally with `node serve.ts`, then open http://localhost:8080.

SPDX-License-Identifier: MIT
