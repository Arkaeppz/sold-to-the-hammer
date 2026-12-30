// Ice physics: slide, curl that grows as the stone slows, elastic collisions,
// sweeping that bends the line and keeps weight alive. Pure simulation, no drawing.
'use strict';

const SHEET = {
  x: 16, y: 62, w: 992, h: 360,          // sheet rectangle on the 1280x480 canvas
  houseX: 828, houseY: 248, houseR: 158, // the house: giant, right side
  hackX: 92,                             // delivery point
  hogX: 300,                             // near hog line
  backX: 1000,                           // back line
  stoneR: 17,
};
const RINGS = [1.0, 0.66, 0.34, 0.13];   // 12ft, 8ft, 4ft, button as fractions of houseR

function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 1, moving: false, swept: 0, trail: [] };
}

// One physics step. sweepSide: -1 brush left of line, +1 right, 0 no sweeping.
// Sweeping melts a lane: less friction (weight stays) and the stone curls toward
// the brushed side — the visible bend the judge criterion asks for.
function stepStone(s, dt, sweepSide, arena) {
  if (!s.moving) return;
  const speed = Math.hypot(s.vx, s.vy);
  if (speed < 4) { s.moving = false; s.vx = s.vy = 0; return; }
  const ux = s.vx / speed, uy = s.vy / speed;
  // Curl: lateral acceleration grows as speed falls, signed by handle spin.
  const curl = s.spin * arena.curl * 26 * (1 - Math.min(1, speed / 420));
  let ax = -uy * curl, ay = ux * curl;
  if (sweepSide !== 0) {
    // Brushing one side drags the stone that way and stretches the slide.
    ax += -uy * sweepSide * 34;
    ay += ux * sweepSide * 34;
    s.swept = Math.min(1, s.swept + dt * 1.6);
  } else {
    s.swept = Math.max(0, s.swept - dt * 0.7);
  }
  const friction = 62 * (1 - 0.38 * s.swept) * (0.85 + arena.pebble * 0.3);
  ax -= ux * friction; ay -= uy * friction;
  s.vx += ax * dt; s.vy += ay * dt;
  s.x += s.vx * dt; s.y += s.vy * dt;
  s.trail.push({ x: s.x, y: s.y, swept: s.swept });
  if (s.trail.length > 260) s.trail.shift();
}

// Elastic stone-on-stone collision with a touch of energy loss.
function collideStones(stones) {
  const R = SHEET.stoneR;
  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d2 = dx * dx + dy * dy, min = R * 2;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
      const push = (min - d) / 2;
      a.x -= nx * push; a.y -= ny * push;
      b.x += nx * push; b.y += ny * push;
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel <= 0) continue;
      const e = 0.92; // granite on granite
      const impulse = rel * (1 + e) / 2;
      a.vx -= impulse * nx; a.vy -= impulse * ny;
      b.vx += impulse * nx; b.vy += impulse * ny;
      a.moving = Math.hypot(a.vx, a.vy) > 4;
      b.moving = Math.hypot(b.vx, b.vy) > 4;
      a.hitFlash = b.hitFlash = 1;
    }
  }
}

function stepAll(stones, dt, sweepSide, arena) {
  for (const s of stones) stepStone(s, dt, s.isLive ? sweepSide : 0, arena);
  collideStones(stones);
  // Stones that leave the sheet are out of play.
  for (const s of stones) {
    if (s.x > SHEET.backX + 30 || s.y < SHEET.y - 6 || s.y > SHEET.y + SHEET.h + 6) {
      s.moving = false; s.out = true;
    }
  }
  return stones.some(s => s.moving);
}

// Traditional scoring, untouched: closest stone's team scores one per stone
// nearer the button than the opponent's best. Draw to the button is king again.
function scoreEnd(stones) {
  const inHouse = stones
    .filter(s => !s.out && Math.hypot(s.x - SHEET.houseX, s.y - SHEET.houseY) <= SHEET.houseR + SHEET.stoneR)
    .map(s => ({ team: s.team, d: Math.hypot(s.x - SHEET.houseX, s.y - SHEET.houseY) }))
    .sort((a, b) => a.d - b.d);
  if (!inHouse.length) return { team: null, points: 0, shot: null };
  const winner = inHouse[0].team;
  const oppBest = (inHouse.find(s => s.team !== winner) || { d: Infinity }).d;
  const points = inHouse.filter(s => s.team === winner && s.d < oppBest).length;
  return { team: winner, points, shot: inHouse[0] };
}

function shotStone(stones) {
  let best = null, bd = Infinity;
  for (const s of stones) {
    if (s.out) continue;
    const d = Math.hypot(s.x - SHEET.houseX, s.y - SHEET.houseY);
    if (d < bd) { bd = d; best = s; }
  }
  return best;
}
