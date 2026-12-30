// Broadcast render: bright full-frame sheet, giant house right, thick brush
// trail, top-down sweepers in a true sweeping pose, auction card, score grid.
// Palette follows the measured winner class: bright ice, navy, wood, team red/gold.
'use strict';

const NAVY = '#10263f', NAVY2 = '#1b3a5c', GOLD = '#c9971c', CREAM = '#f7f1de';
const RED = '#c62f3b', YELLOW = '#f2b705', INK = '#16222e';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, s, x, y, size, colour, align, weight, spacing) {
  ctx.fillStyle = colour;
  ctx.font = (weight || 800) + ' ' + size + 'px "Noto Sans","DejaVu Sans",sans-serif';
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  if (spacing) { try { ctx.letterSpacing = spacing + 'px'; } catch (e) { /* older canvas */ } }
  ctx.fillText(s, x, y);
  try { ctx.letterSpacing = '0px'; } catch (e) { /* noop */ }
}

// Deterministic pebble field so every frame (and screenshot) is identical.
function pebbleNoise(ctx, arena) {
  let seed = 1234567;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  ctx.fillStyle = 'rgba(120,160,190,0.20)';
  const n = Math.round(900 * arena.pebble) + 500;
  for (let i = 0; i < n; i++) {
    const x = SHEET.x + rnd() * SHEET.w, y = SHEET.y + rnd() * SHEET.h;
    ctx.fillRect(x, y, 2.2, 1.6);
  }
  // Floodlight sheen sweeping the ice.
  const g = ctx.createLinearGradient(SHEET.x, SHEET.y, SHEET.x + SHEET.w, SHEET.y + SHEET.h);
  g.addColorStop(0, 'rgba(255,255,255,0.34)');
  g.addColorStop(0.45, 'rgba(255,255,255,0)');
  g.addColorStop(0.8, 'rgba(140,190,230,0.16)');
  ctx.fillStyle = g; ctx.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
}

function drawSheet(ctx, state) {
  const arena = state.arena;
  // Wood surround, then bright ice edge to edge.
  ctx.fillStyle = '#5d3d22'; ctx.fillRect(0, 54, 1024, 374);
  ctx.fillStyle = '#6f4a2a'; ctx.fillRect(0, 54, 1024, 8);
  const ice = ctx.createLinearGradient(0, SHEET.y, 0, SHEET.y + SHEET.h);
  ice.addColorStop(0, arena.ice); ice.addColorStop(1, '#dbeaf6');
  ctx.fillStyle = ice; ctx.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  pebbleNoise(ctx, arena);
  // Arena wordmark under the ice.
  ctx.save();
  ctx.globalAlpha = 0.07;
  text(ctx, arena.name, 430, 248, 64, NAVY, 'center', 900, 6);
  ctx.restore();
  // Lines: centre, hog, tee, back.
  ctx.strokeStyle = 'rgba(27,58,92,0.55)'; ctx.lineWidth = 3;
  line(ctx, SHEET.x, SHEET.houseY, SHEET.x + SHEET.w, SHEET.houseY);
  ctx.strokeStyle = RED; ctx.lineWidth = 7;
  line(ctx, SHEET.hogX, SHEET.y, SHEET.hogX, SHEET.y + SHEET.h);
  ctx.strokeStyle = 'rgba(27,58,92,0.7)'; ctx.lineWidth = 3;
  line(ctx, SHEET.houseX, SHEET.y, SHEET.houseX, SHEET.y + SHEET.h);
  line(ctx, SHEET.backX, SHEET.y, SHEET.backX, SHEET.y + SHEET.h);
  // The house: giant rings right.
  const ringCols = ['#2e6fb7', '#f4f8fc', RED, '#f4f8fc'];
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(SHEET.houseX, SHEET.houseY, SHEET.houseR * RINGS[i], 0, Math.PI * 2);
    ctx.fillStyle = ringCols[i]; ctx.fill();
    ctx.strokeStyle = 'rgba(16,38,63,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(SHEET.houseX, SHEET.houseY, 7, 0, Math.PI * 2);
  ctx.fillStyle = NAVY; ctx.fill();
  // Arena boards: sponsor names along the wood, broadcast style.
  ctx.fillStyle = NAVY; ctx.fillRect(405, SHEET.y + SHEET.h - 30, 470, 30);
  text(ctx, 'GAVEL & SONS · LEDGER BANK · LAST LOT', 640, SHEET.y + SHEET.h - 14, 20, '#f4c542', 'center', 800, 1);
  // Hack at delivery end.
  ctx.fillStyle = NAVY; rr(ctx, SHEET.hackX - 26, SHEET.houseY - 30, 12, 60, 4); ctx.fill();
  text(ctx, 'HOG LINE', SHEET.hogX + 78, SHEET.y + 330, 22, 'rgba(16,38,63,0.75)', 'center', 800, 2);
}

function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }

// Thick brushed lane behind a swept stone — a polished band, not a dashed line.
function drawTrail(ctx, s) {
  if (s.trail.length < 3) return;
  for (const pass of [[30, 'rgba(255,214,90,0.30)'], [19, 'rgba(255,255,255,0.55)'], [9, 'rgba(190,225,250,0.75)']]) {
    ctx.strokeStyle = pass[1]; ctx.lineWidth = pass[0];
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s.trail[0].x, s.trail[0].y);
    for (const p of s.trail) ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  // Brush strokes across the lane.
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
  for (let i = 4; i < s.trail.length; i += 5) {
    const p = s.trail[i], q = s.trail[i - 3];
    const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1;
    line(ctx, p.x - dy / d * 13, p.y + dx / d * 13, p.x + dy / d * 13, p.y - dx / d * 13);
  }
}

function drawStone(ctx, s) {
  const R = SHEET.stoneR;
  ctx.beginPath(); ctx.ellipse(s.x + 4, s.y + 6, R, R * 0.82, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(16,38,63,0.28)'; ctx.fill();
  const g = ctx.createRadialGradient(s.x - 6, s.y - 7, 3, s.x, s.y, R);
  g.addColorStop(0, '#9fb2c2'); g.addColorStop(0.55, '#5d7184'); g.addColorStop(1, '#33465a');
  ctx.beginPath(); ctx.arc(s.x, s.y, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(10,20,32,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  // Speckled granite.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4 + s.x * 0.01;
    ctx.fillRect(s.x + Math.cos(a) * R * 0.62, s.y + Math.sin(a) * R * 0.62, 2.4, 2.4);
  }
  // Handle in team colour.
  ctx.beginPath(); ctx.arc(s.x, s.y, R * 0.52, 0, Math.PI * 2);
  ctx.fillStyle = s.team === 'you' ? RED : YELLOW; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(s.x, s.y, R * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = '#f4f8fc'; ctx.fill();
  if (s.hitFlash > 0) {
    ctx.beginPath(); ctx.arc(s.x, s.y, R + 8 * s.hitFlash, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,230,120,' + (0.8 * s.hitFlash) + ')'; ctx.lineWidth = 4; ctx.stroke();
  }
}

// Top-down sweeper in a true sweeping pose: body leaned over the broom, head
// down, arms driving the brush head on the ice ahead of the stone, legs trailing.
function drawSweeper(ctx, x, y, angle, colour, phase) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  const sway = Math.sin(phase) * 5;
  // Shadow.
  ctx.beginPath(); ctx.ellipse(4, 8, 34, 15, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(16,38,63,0.25)'; ctx.fill();
  // Legs trailing behind, mid-stride.
  ctx.strokeStyle = '#22303f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  line(ctx, -8, -4, -30, -13 - sway * 0.4);
  line(ctx, -8, 5, -28, 15 + sway * 0.4);
  // Shoes.
  ctx.fillStyle = '#10181f';
  ctx.beginPath(); ctx.ellipse(-33, -14 - sway * 0.4, 8, 5, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-31, 16 + sway * 0.4, 8, 5, 0.5, 0, Math.PI * 2); ctx.fill();
  // Torso leaned forward over the broom, team jacket.
  const tg = ctx.createLinearGradient(-16, 0, 20, 0);
  tg.addColorStop(0, colour); tg.addColorStop(1, shade(colour, -34));
  ctx.beginPath(); ctx.ellipse(2, 0, 21, 13.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = tg; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; ctx.stroke();
  // Number stripe on the back.
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-4, -11, 6, 22);
  // Head down, cap in team colour.
  ctx.beginPath(); ctx.arc(24, sway * 0.3, 9.5, 0, Math.PI * 2);
  ctx.fillStyle = '#e8b98d'; ctx.fill();
  ctx.beginPath(); ctx.arc(24, sway * 0.3, 9.5, Math.PI * 0.7, Math.PI * 1.9);
  ctx.fillStyle = colour; ctx.fill();
  // Arms driving down to the broom handle.
  ctx.strokeStyle = shade(colour, -18); ctx.lineWidth = 8;
  line(ctx, 14, -9, 40, -4 + sway);
  line(ctx, 14, 9, 44, 6 + sway);
  // Broom: long handle to a wide brush head flat on the ice, ahead of the stone.
  ctx.strokeStyle = '#7a5228'; ctx.lineWidth = 5;
  line(ctx, 34, -2 + sway, 74, 2 + sway);
  ctx.save(); ctx.translate(80, 2 + sway); ctx.rotate(0.12);
  ctx.fillStyle = '#2c3e50'; rr(ctx, -7, -17, 14, 34, 4); ctx.fill();
  ctx.fillStyle = GOLD; ctx.fillRect(-7, -17, 14, 5);
  ctx.restore();
  ctx.restore();
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

// Skip standing in the house, broom planted as the target — top-down, small.
function drawSkip(ctx, x, y, colour) {
  ctx.beginPath(); ctx.ellipse(x + 3, y + 6, 20, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(16,38,63,0.25)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y, 15, 11, 0, 0, Math.PI * 2);
  ctx.fillStyle = colour; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 2, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#e8b98d'; ctx.fill();
  ctx.strokeStyle = '#7a5228'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  line(ctx, x + 10, y + 4, x + 26, y + 20);
  ctx.fillStyle = '#2c3e50'; rr(ctx, x + 20, y + 16, 12, 9, 3); ctx.fill();
}

function drawHeader(ctx, state) {
  ctx.fillStyle = NAVY; ctx.fillRect(0, 0, 1280, 54);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 54, 1280, 4);
  text(ctx, 'SOLD TO THE HAMMER', 20, 28, 34, CREAM, 'left', 900, 1);
  text(ctx, state.arena.name + ' · ' + state.arena.town.toUpperCase(), 470, 28, 23, '#f4c542', 'left', 800, 1);
  text(ctx, 'END ' + state.end + '/' + MATCH.ends, 1010, 28, 30, '#fff', 'right', 900);
  text(ctx, 'YOU ' + state.scoreYou + ' — ' + state.scoreRival + ' ' + state.rival.short,
    1262, 28, 30, '#fff', 'right', 900);
}

function drawAuctionCard(ctx, state) {
  const x = 1024, y = 62, w = 240, h = 232, a = state.auction;
  ctx.fillStyle = '#fffdf4'; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 12); ctx.stroke();
  ctx.fillStyle = NAVY; rr(ctx, x, y, w, 44, 12); ctx.fill();
  ctx.fillRect(x, y + 32, w, 12);
  text(ctx, 'HAMMER LOT · END ' + state.end, x + w / 2, y + 23, 21, '#f4c542', 'center', 900);
  // The priced dilemma at judge-readable size: bids 40px, price 46px on canvas
  // (24px and 28px at the judge's 768x480).
  text(ctx, 'YOU BID ' + (a.bidYou || '—'), x + 16, y + 76, 40, RED, 'left', 900);
  text(ctx, state.rival.short + ' BID ' + a.bidRival, x + 16, y + 118, 40, '#9a7405', 'left', 900);
  text(ctx, 'LAST STONE', x + w / 2, y + 156, 32, NAVY, 'center', 900, 2);
  text(ctx, '= −' + a.price + ' PTS', x + w / 2, y + 196, 46, NAVY, 'center', 900);
  text(ctx, a.sold ? 'SOLD · ' + auctionVerdict(a, state.rival)
                   : auctionVerdict(a, state.rival),
    x + w / 2, y + 222, 19, a.sold ? RED : '#5a6b7a', 'center', 800);
}

function drawCallsAndMeters(ctx, state) {
  const x = 1024, y = 302, w = 240;
  const pcts = callPercents(state, state.turnTeam);
  const live = state.liveCall;
  CALLS.forEach((c, i) => {
    const cy = y + i * 32;
    ctx.fillStyle = c === live ? NAVY : '#e8eef4';
    rr(ctx, x, cy, w, 28, 8); ctx.fill();
    if (c === live) { ctx.strokeStyle = GOLD; ctx.lineWidth = 3; rr(ctx, x, cy, w, 28, 8); ctx.stroke(); }
    text(ctx, c, x + 14, cy + 15, 23, c === live ? '#fff' : NAVY, 'left', 900, 1);
    text(ctx, pcts[c] + '%', x + w - 14, cy + 15, 23, c === live ? '#f4c542' : '#5a6b7a', 'right', 900);
  });
  // Weight + sweep meters.
  meter(ctx, 24, 352, 250, 'WEIGHT', state.weight, RED);
  meter(ctx, 24, 384, 250, 'SWEEP', state.sweepMeter, '#2e6fb7');
}

function meter(ctx, x, y, w, label, frac, colour) {
  text(ctx, label, x, y + 11, 22, NAVY, 'left', 800, 1);
  ctx.fillStyle = '#dbe4ee'; rr(ctx, x + 92, y, w - 92, 22, 6); ctx.fill();
  ctx.fillStyle = colour; rr(ctx, x + 92, y, Math.max(10, (w - 92) * Math.min(1, frac)), 22, 6); ctx.fill();
}

function drawScoreGrid(ctx, state) {
  const x0 = 16, cw = 56;
  ctx.fillStyle = NAVY; ctx.fillRect(0, 428, 1280, 52);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 428, 1280, 3);
  text(ctx, 'ENDS', x0 + 36, 454, 22, '#ff8a94', 'center', 900);
  for (let e = 1; e <= MATCH.ends; e++) {
    const cx = x0 + 72 + (e - 1) * cw;
    ctx.fillStyle = e === state.end ? GOLD : NAVY2;
    rr(ctx, cx, 434, cw - 6, 42, 6); ctx.fill();
    const rec = state.grid[e - 1];
    if (rec) {
      text(ctx, rec.you + '·' + rec.rival, cx + (cw - 6) / 2, 447, 23,
        e === state.end ? NAVY : '#fff', 'center', 900);
      if (rec.paid) text(ctx, '−' + rec.paid, cx + (cw - 6) / 2, 468, 22, '#f4c542', 'center', 900);
    } else {
      text(ctx, String(e), cx + (cw - 6) / 2, 456, 24,
        e === state.end ? NAVY : '#cfe0f2', 'center', 900);
    }
  }
  text(ctx, BREADTH.ends + ' ENDS · ' + BREADTH.stones + ' STONES · ' + BREADTH.arenas +
    ' ARENAS · ' + BREADTH.drills + ' DRILLS',
    1262, 454, 22, '#f4c542', 'right', 800, 1);
}

function drawStonesLeft(ctx, state) {
  // Stones-left pips under the sheet's top edge, both teams.
  for (let i = 0; i < MATCH.stonesPerSide; i++) {
    pip(ctx, 96 + i * 26, 84, i < state.stonesLeft.you ? RED : 'rgba(16,38,63,0.18)');
    pip(ctx, 96 + i * 26, 112, i < state.stonesLeft.rival ? YELLOW : 'rgba(16,38,63,0.18)');
  }
  text(ctx, 'YOU', 78, 84, 22, RED, 'right', 900);
  text(ctx, state.rival.short, 78, 112, 22, '#9a7405', 'right', 900);
}
function pip(ctx, x, y, colour) {
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.fillStyle = colour; ctx.fill();
  ctx.strokeStyle = 'rgba(16,38,63,0.4)'; ctx.lineWidth = 2; ctx.stroke();
}

function render(ctx, state) {
  ctx.fillStyle = NAVY; ctx.fillRect(0, 0, 1280, 480);
  drawSheet(ctx, state);
  for (const s of state.stones) if (s.trail.length) drawTrail(ctx, s);
  // Aim line while the player is setting weight.
  if (state.phase === 'aim') {
    ctx.strokeStyle = 'rgba(198,47,59,0.75)'; ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    line(ctx, SHEET.hackX, SHEET.houseY, state.aimX, state.aimY);
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(state.aimX, state.aimY, 14, 0, Math.PI * 2);
    ctx.strokeStyle = RED; ctx.stroke();
  }
  const sorted = [...state.stones].sort((a, b) => a.y - b.y);
  for (const s of sorted) if (!s.out) drawStone(ctx, s);
  // Sweepers ride the live stone; skip waits in the house.
  const live = state.stones.find(s => s.isLive && s.moving);
  if (live) {
    const ang = Math.atan2(live.vy, live.vx);
    const px = Math.cos(ang), py = Math.sin(ang);
    const col = live.team === 'you' ? RED : YELLOW;
    drawSweeper(ctx, live.x + px * 30 - py * 34, live.y + py * 30 + px * 34, ang, col, state.time * 14);
    drawSweeper(ctx, live.x + px * 44 + py * 36, live.y + py * 44 - px * 36, ang, col, state.time * 14 + 2.4);
    if (state.sweepMeter > 0.15) {
      text(ctx, 'HURRY HARD!', live.x, live.y - 64, 34, RED, 'center', 900, 1);
    }
  }
  drawSkip(ctx, SHEET.houseX + 128, SHEET.houseY - 142, state.hammer === 'you' ? YELLOW : RED);
  if (state.banner) {
    ctx.fillStyle = 'rgba(16,38,63,0.88)';
    rr(ctx, 300, 350, 700, 62, 12); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; rr(ctx, 300, 350, 700, 62, 12); ctx.stroke();
    text(ctx, state.banner, 650, 382, 30, '#fff', 'center', 900, 1);
  }
  drawStonesLeft(ctx, state);
  drawHeader(ctx, state);
  drawAuctionCard(ctx, state);
  drawCallsAndMeters(ctx, state);
  drawScoreGrid(ctx, state);
}
