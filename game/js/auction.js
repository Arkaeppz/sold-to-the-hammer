// THE LAW: the hammer is not inherited, it is auctioned — every end, in points.
// Win the lot and you throw last, but your bid is deducted from your score at
// once. Lose it and your rival pays for last stone while you keep your points
// and play the steal. Every shot after the gavel is priced by what was paid.
'use strict';

function newAuction(end, scoreYou, scoreRival, rival) {
  return {
    end,
    lot: 'HAMMER — LAST STONE, END ' + end,
    bidYou: 0,
    bidRival: MATCH.openingBid,   // the rival opens the bidding
    highBidder: 'rival',
    price: MATCH.openingBid,
    turn: 'you',                  // you answer the opening bid
    sold: false,
    hammer: null,
    paid: 0,
    log: [rival.short + ' OPENS AT ' + MATCH.openingBid],
    scoreYou, scoreRival,
  };
}

// A bid must beat the price and cannot exceed what the end can repay.
function legalBids(a) {
  const bids = [];
  for (let b = a.price + 1; b <= MATCH.maxBid; b++) bids.push(b);
  return bids;
}

function placeBid(a, who, amount, rival) {
  if (a.sold || amount <= a.price || amount > MATCH.maxBid) return false;
  a.price = amount;
  a.highBidder = who;
  if (who === 'you') a.bidYou = amount; else a.bidRival = amount;
  a.log.push((who === 'you' ? 'YOU' : rival.short) + ' BID ' + amount);
  a.turn = who === 'you' ? 'rival' : 'you';
  return true;
}

// Passing sells the lot: the high bidder pays the price from their score and
// takes the hammer. The ledger entry is what the broadcast grid shows.
function passAuction(a, who, rival) {
  if (a.sold) return null;
  a.sold = true;
  a.hammer = a.highBidder;
  a.paid = a.price;
  a.log.push('SOLD TO ' + (a.hammer === 'you' ? 'YOU' : rival.short) + ' — ' + a.paid + ' PTS');
  return {
    hammer: a.hammer,
    paid: a.paid,
    scoreYou: a.scoreYou - (a.hammer === 'you' ? a.paid : 0),
    scoreRival: a.scoreRival - (a.hammer === 'rival' ? a.paid : 0),
    passedBy: who,
  };
}

// What last stone must produce to break even — the priced dilemma in one line.
function breakEven(a) {
  return a.price + 1; // score this many with the hammer or the lot lost you points
}

function auctionVerdict(a, rival) {
  if (!a.sold) {
    return a.turn === 'you'
      ? 'RAISE TO ' + (a.price + 1) + ' OR PASS'
      : rival.short + ' IS THINKING…';
  }
  return a.hammer === 'you'
    ? 'SCORE ' + breakEven(a) + ' TO PROFIT'
    : 'STEAL — SHE BLEEDS';
}
