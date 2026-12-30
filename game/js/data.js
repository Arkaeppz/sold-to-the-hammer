// SOLD TO THE HAMMER — world data: arenas, rival skips, drills.
// Breadth numbers shown in the HUD are counted from these tables, never typed by hand.
'use strict';

const ARENAS = [
  { name: 'GAVELHALL', town: 'Trondheim', ice: '#eef6fb', pebble: 0.55, curl: 1.00, crowd: 'auctioneers in the rafters' },
  { name: 'LEDGERDOME', town: 'Winnipeg', ice: '#eaf3fa', pebble: 0.70, curl: 1.12, crowd: 'grain traders, loud' },
  { name: 'THE SALEROOM', town: 'Edinburgh', ice: '#f2f7f4', pebble: 0.45, curl: 0.92, crowd: 'silent, then gasps' },
  { name: 'BIDDER\'S BARN', town: 'Duluth', ice: '#edf4fb', pebble: 0.80, curl: 1.20, crowd: 'farmers with paddles' },
  { name: 'HAMMERHAUS', town: 'Bern', ice: '#eef5f2', pebble: 0.50, curl: 0.97, crowd: 'cowbells at the hog line' },
  { name: 'LAST LOT ARENA', town: 'Sapporo', ice: '#f0f6fc', pebble: 0.62, curl: 1.06, crowd: 'a hush, then a roar' },
];

const SKIPS = [
  { name: 'MAREN VOSS', short: 'VOSS', style: 'the closer', aggression: 0.82, drawSkill: 0.90, takeSkill: 0.86, bidCeiling: 3, colour: '#f2b705' },
  { name: 'ILYA BRANDT', short: 'BRANDT', style: 'the accountant', aggression: 0.55, drawSkill: 0.86, takeSkill: 0.80, bidCeiling: 2, colour: '#f2b705' },
  { name: 'SANNA HOLT', short: 'HOLT', style: 'the thief', aggression: 0.74, drawSkill: 0.93, takeSkill: 0.72, bidCeiling: 3, colour: '#f2b705' },
  { name: 'PIOTR LUND', short: 'LUND', style: 'the hammer', aggression: 0.95, drawSkill: 0.78, takeSkill: 0.94, bidCeiling: 4, colour: '#f2b705' },
  { name: 'AKIRA SEN', short: 'SEN', style: 'the surgeon', aggression: 0.63, drawSkill: 0.95, takeSkill: 0.88, bidCeiling: 2, colour: '#f2b705' },
];

const DRILLS = [
  'Button draw, no sweep', 'Freeze on the shot stone', 'Guard the four-foot',
  'Double takeout, centre line', 'Come-around to the pin', 'Hit and roll behind cover',
  'Blank the end on purpose', 'Steal against the hammer', 'Force the single',
  'Raise your own guard in', 'Peel the corner guard', 'Last-stone draw for two',
];

const MATCH = {
  ends: 10,
  stonesPerSide: 8,          // 16 stones an end, four players a side
  playersPerSide: 4,
  openingBid: 1,             // the auctioneer opens every end at one point
  maxBid: 4,
};

const BREADTH = {
  ends: MATCH.ends,
  stones: MATCH.stonesPerSide * 2,
  arenas: ARENAS.length,
  drills: DRILLS.length,
  skips: SKIPS.length,
};
