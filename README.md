[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/Arkaeppz/sold-to-the-hammer/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/Arkaeppz/sold-to-the-hammer/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

# SOLD TO THE HAMMER — The Hammer Is Auctioned Every End

An entry for the make.fun bounty
[Make the best curling game](https://make.fun/bounty/best-curling-game-20261228-2125).

Curling whole and traditional — draws to the button, guards, freezes,
takeouts, sixteen stones an end — with one law added: **the hammer is not
inherited, it is auctioned**. Before every end, last stone goes under the
gavel and both skips bid in match points. Win the lot and you throw last,
but your bid is deducted from your score on the spot: `BID YOU 2 · VOSS 3 ·
LAST STONE = −3`. Lose it and your rival pays for the hammer while you keep
your points and play the steal. Every shot after the gavel is priced by what
was paid — a skip who bought last stone for 3 cannot blank the end.

- Full curling engine: slide, curl that grows as the stone slows, elastic
  stone collisions, weight = the shot you called.
- Sweeping bends the line toward the brushed side and keeps weight alive,
  leaving a thick polished brush trail on the sheet.
- 10 ends, 16 stones an end, hammer auctioned before every end.
- 6 arenas (Gavelhall to Last Lot Arena), each with its own pebble and curl.
- 5 rival skips who bid by price and call shots the price demands.
- 12 drills, from the button draw to the last-stone draw for two.

## Play

Open `game/index.html` in a desktop browser — no build step, no network.

- Auction: keys `2`/`3`/`4` raise the bid, `P` passes and sells the lot.
- Aim with the mouse, hold and release `SPACE` (or mouse) to set weight.
- While your stone slides, hold `S`/`D` to sweep it left or right.
- `N` starts the next end after the tally.

## Hand in

`MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` to
`out/` and writes `out/dossier.json` with the kit's `buildDossier`.
