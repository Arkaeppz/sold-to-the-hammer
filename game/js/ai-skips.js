// Rival skips: they bid the hammer by its price, then call shots the price demands.
// A skip who paid 3 for last stone cannot blank the end — she must chase points,
// and that desperation is readable on the sheet.
'use strict';

// How much is last stone worth this end? Late ends and a tied score raise it;
// a big lead lowers it. The rival bids up to her ceiling, never past value.
function hammerValue(end, scoreYou, scoreRival) {
  let v = 1;
  if (end >= 8) v += 1;
  if (end === MATCH.ends) v += 1;
  if (Math.abs(scoreYou - scoreRival) <= 1) v += 1;
  if (scoreRival - scoreYou >= 4) v -= 1;
  return Math.max(0, Math.min(MATCH.maxBid, v));
}

function rivalBidDecision(a, rival, rng) {
  const value = Math.min(rival.bidCeiling, hammerValue(a.end, a.scoreYou, a.scoreRival));
  if (a.price < value && rng() < 0.35 + rival.aggression * 0.6) return a.price + 1;
  return 0; // pass — the lot is yours, and so is the bill
}

// Shot calls with honest percentages, priced by the auction: the team that paid
// for the hammer attacks; the team that sold it guards and steals.
function callShot(state, team) {
  const shot = shotStone(state.stones);
  const mine = shot && shot.team === team;
  const paid = state.hammer === team ? state.paid : 0;
  const stonesLeft = state.stonesLeft[team];
  if (!shot) return { call: 'DRAW', pct: 82, aim: 'button' };
  if (mine && stonesLeft > 2) return { call: 'GUARD', pct: 78, aim: 'guard' };
  if (!mine && paid >= 2) return { call: 'TAKEOUT', pct: 68, aim: 'shot' };
  if (!mine && state.hammer !== team) return { call: 'FREEZE', pct: 61, aim: 'freeze' };
  if (!mine) return { call: 'TAKEOUT', pct: 74, aim: 'shot' };
  return { call: 'DRAW', pct: 80, aim: 'button' };
}

const CALLS = ['DRAW', 'GUARD', 'TAKEOUT', 'FREEZE'];
function callPercents(state, team) {
  const base = { DRAW: 82, GUARD: 78, TAKEOUT: 71, FREEZE: 61 };
  const shot = shotStone(state.stones);
  if (shot && shot.team !== team) { base.TAKEOUT += 6; base.FREEZE += 5; base.DRAW -= 9; }
  if (shot && shot.team === team) { base.GUARD += 8; base.DRAW += 4; base.TAKEOUT -= 12; }
  const skill = team === 'rival' ? state.rival.drawSkill : 0.88;
  for (const c of CALLS) base[c] = Math.round(Math.max(34, Math.min(96, base[c] * (0.7 + skill * 0.4))));
  return base;
}

// Aim point + weight for a called shot, with skip-skill error.
function planDelivery(state, team, call, rng) {
  const shot = shotStone(state.stones);
  const err = (1 - (team === 'rival' ? state.rival.drawSkill : 0.88)) * 46;
  const jx = (rng() - 0.5) * err, jy = (rng() - 0.5) * err;
  let tx = SHEET.houseX, ty = SHEET.houseY, weight = 0.62;
  if (call === 'GUARD') { tx = SHEET.houseX - SHEET.houseR - 66; ty = SHEET.houseY + jy; weight = 0.5; }
  if (call === 'FREEZE' && shot) { tx = shot.x - SHEET.stoneR * 2.1; ty = shot.y; weight = 0.64; }
  if (call === 'TAKEOUT' && shot) { tx = shot.x; ty = shot.y; weight = 0.9; }
  if (call === 'DRAW') { tx = SHEET.houseX + jx; ty = SHEET.houseY + jy; weight = 0.62; }
  return { tx, ty, weight };
}
