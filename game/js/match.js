// Match flow: auction the hammer, throw 16 stones, score traditionally, repeat.
// Phases: auction -> aim/deliver (alternating, hammer throws last) -> end tally.
// Deterministic scene presets (?scene=cover|auction|sweep|final) stage real
// mid-match states so screenshots are true renders of this same code.
'use strict';

function seededRng(seed) {
  let s = seed;
  return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
}

function newMatch(rivalIdx, arenaIdx) {
  const rival = SKIPS[rivalIdx % SKIPS.length];
  const state = {
    rival, arena: ARENAS[arenaIdx % ARENAS.length],
    end: 1, scoreYou: 0, scoreRival: 0,
    grid: [], stones: [], stonesLeft: { you: 8, rival: 8 },
    hammer: null, paid: 0, auction: null,
    phase: 'auction', turnTeam: 'rival', liveCall: 'DRAW',
    weight: 0.62, sweepMeter: 0, aimX: SHEET.houseX, aimY: SHEET.houseY,
    banner: null, time: 0, rng: seededRng(987654321),
    message: '',
  };
  startEnd(state);
  return state;
}

function startEnd(state) {
  state.stones = [];
  state.stonesLeft = { you: MATCH.stonesPerSide, rival: MATCH.stonesPerSide };
  state.auction = newAuction(state.end, state.scoreYou, state.scoreRival, state.rival);
  state.phase = 'auction';
  state.banner = 'END ' + state.end + ' — THE HAMMER IS FOR SALE';
}

// Player raises or passes; the rival answers by price until the lot sells.
function playerBid(state, amount) {
  if (state.phase !== 'auction') return;
  if (amount === 0) { settleAuction(state, passAuction(state.auction, 'you', state.rival)); return; }
  if (!placeBid(state.auction, 'you', amount, state.rival)) return;
  const answer = rivalBidDecision(state.auction, state.rival, state.rng);
  if (answer > 0) placeBid(state.auction, 'rival', answer, state.rival);
  else settleAuction(state, passAuction(state.auction, 'rival', state.rival));
}

function settleAuction(state, result) {
  if (!result) return;
  state.hammer = result.hammer;
  state.paid = result.paid;
  state.scoreYou = result.scoreYou;
  state.scoreRival = result.scoreRival;
  // Hammer throws last, so the other team leads the end.
  state.turnTeam = state.hammer === 'you' ? 'rival' : 'you';
  state.phase = state.turnTeam === 'you' ? 'aim' : 'ai';
  state.banner = 'SOLD! ' + (state.hammer === 'you' ? 'YOU' : state.rival.short) +
    ' PAID ' + state.paid + ' FOR LAST STONE';
  state.liveCall = callShot(state, state.turnTeam).call;
}

function deliver(state, team, tx, ty, weight) {
  const s = makeStone(team, SHEET.hackX, SHEET.houseY);
  const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy) || 1;
  const speed = 240 + weight * 460;
  s.vx = dx / d * speed; s.vy = dy / d * speed;
  s.spin = ty >= SHEET.houseY ? 1 : -1;
  s.moving = true; s.isLive = true;
  state.stones.push(s);
  state.stonesLeft[team]--;
  state.weight = weight;
  state.phase = 'slide';
  return s;
}

function afterStone(state) {
  for (const s of state.stones) { s.isLive = false; s.hitFlash = 0; }
  const thrown = MATCH.stonesPerSide * 2 - state.stonesLeft.you - state.stonesLeft.rival;
  if (thrown >= MATCH.stonesPerSide * 2) { tallyEnd(state); return; }
  // Alternate; with equal stones thrown the lead team throws, hammer last.
  state.turnTeam = state.stonesLeft.you === state.stonesLeft.rival
    ? (state.hammer === 'you' ? 'rival' : 'you')
    : (state.stonesLeft.you > state.stonesLeft.rival ? 'you' : 'rival');
  state.liveCall = callShot(state, state.turnTeam).call;
  state.phase = state.turnTeam === 'you' ? 'aim' : 'ai';
}

function tallyEnd(state) {
  const res = scoreEnd(state.stones);
  const rec = { you: 0, rival: 0, paid: state.paid, hammer: state.hammer };
  if (res.team === 'you') { rec.you = res.points; state.scoreYou += res.points; }
  if (res.team === 'rival') { rec.rival = res.points; state.scoreRival += res.points; }
  state.grid[state.end - 1] = rec;
  const profited = res.team === state.hammer && res.points > state.paid;
  state.banner = res.team
    ? (res.team === 'you' ? 'YOU' : state.rival.short) + ' SCORE ' + res.points +
      (profited ? ' — THE LOT PAID OFF' : ' — THE LOT BIT BACK')
    : 'BLANK END — ' + state.paid + ' PTS BURNED';
  state.phase = state.end >= MATCH.ends ? 'final' : 'tally';
  if (state.phase === 'final') {
    state.banner = state.scoreYou > state.scoreRival ? 'YOU WIN THE SALE ' + state.scoreYou + '—' + state.scoreRival
      : state.rival.short + ' WINS ' + state.scoreRival + '—' + state.scoreYou;
  }
}

function nextEnd(state) {
  if (state.end >= MATCH.ends) return;
  state.end++;
  startEnd(state);
}

// ---- Deterministic staged states for screenshots (real stones, real trail) ----
function stageStones(state, list) {
  state.stones = list.map(([team, x, y]) => {
    const s = makeStone(team, x, y);
    s.trail = [];
    return s;
  });
}

function stageScene(name) {
  const state = newMatch(0, 0); // VOSS at GAVELHALL
  // Ends 1-8 already played; the grid shows points and hammer prices paid.
  state.grid = [
    { you: 2, rival: 0, paid: 1 }, { you: 0, rival: 2, paid: 2 },
    { you: 1, rival: 0, paid: 1 }, { you: 0, rival: 1, paid: 1 },
    { you: 2, rival: 0, paid: 2 }, { you: 0, rival: 2, paid: 3 },
    { you: 1, rival: 0, paid: 1 }, { you: 0, rival: 1, paid: 2 },
  ];
  state.end = 9; state.scoreYou = 6; state.scoreRival = 6;
  const H = SHEET.houseX, Y = SHEET.houseY;
  if (name === 'auction') {
    state.auction = newAuction(9, 6, 6, state.rival);
    placeBid(state.auction, 'you', 2, state.rival);
    placeBid(state.auction, 'rival', 3, state.rival);
    state.phase = 'auction';
    state.banner = '6–6 — RAISE TO 4, OR LET VOSS PAY 3?';
    stageStones(state, [
      ['you', H - 30, Y - 44], ['rival', H + 46, Y + 30], ['you', H + 88, Y - 70],
      ['rival', H - 96, Y + 64], ['you', H - 150, Y - 20], ['rival', H + 120, Y + 84],
      ['you', H - 210, Y + 40], ['rival', H - 250, Y - 58], ['you', H + 40, Y - 118],
      ['rival', H - 60, Y + 116],
    ]);
    state.stonesLeft = { you: 3, rival: 3 };
    state.liveCall = 'DRAW'; state.weight = 0.62; state.sweepMeter = 0.2;
    return state;
  }
  // Sold: Voss paid 3 for last stone in end 9.
  state.auction = newAuction(9, 6, 6, state.rival);
  placeBid(state.auction, 'you', 2, state.rival);
  placeBid(state.auction, 'rival', 3, state.rival);
  const res = passAuction(state.auction, 'you', state.rival);
  state.hammer = res.hammer; state.paid = res.paid;
  state.scoreYou = res.scoreYou; state.scoreRival = res.scoreRival; // 6 — 3, she paid
  state.turnTeam = 'you';
  stageStones(state, [
    ['rival', H - 18, Y - 26], ['you', H + 52, Y + 44], ['rival', H + 96, Y - 62],
    ['you', H - 104, Y + 58], ['you', H - 158, Y - 30], ['rival', H + 128, Y + 76],
    ['you', H - 224, Y + 46], ['rival', H - 268, Y - 64], ['you', H + 34, Y - 124],
    ['rival', H - 72, Y + 122], ['you', H + 142, Y - 18], ['rival', H - 330, Y + 8],
    ['you', H - 392, Y - 92], ['rival', H - 470, Y + 118], ['you', H - 540, Y - 130],
  ]);
  state.stonesLeft = { you: 1, rival: 2 };
  // Live stone mid-slide with a real swept trail, sweepers on it.
  const live = makeStone('you', 470, Y + 58);
  live.vx = 300; live.vy = -26; live.moving = true; live.isLive = true; live.swept = 0.9;
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    live.trail.push({ x: 150 + t * 320, y: Y + 96 - t * 38 + Math.sin(t * 5) * 4, swept: 0.9 });
  }
  state.stones.push(live);
  state.phase = 'slide';
  state.liveCall = 'TAKEOUT'; state.weight = 0.88; state.sweepMeter = 0.86;
  state.time = 3.2;
  if (name === 'sweep') {
    state.banner = 'SWEEP BENDS IT ONTO HER SHOT STONE';
  } else if (name === 'final') {
    state.end = 10; state.scoreYou = 8; state.scoreRival = 7;
    state.grid[8] = { you: 2, rival: 0, paid: 3 };
    state.banner = 'VOSS MUST SCORE 3 TO COVER HER LOT';
    state.liveCall = 'FREEZE';
  } else {
    state.banner = null; // cover: the auction card carries the dilemma
  }
  return state;
}
