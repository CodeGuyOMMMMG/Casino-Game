/* ============================================================
   MIDNIGHT VAULT · rules engine
   Pure functions with no DOM access. Used by the UI and by the
   Monte Carlo tuning script.
   ============================================================ */

function weightedPick(items, rng = Math.random) {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let roll = rng() * total;
  for (const item of items) {
    roll -= item.weight;
    if (roll < 0) return item;
  }
  return items[items.length - 1];
}

function spinSlotGrid(machine, rng = Math.random) {
  const pool = [...machine.symbols, machine.scatter];
  const grid = [];
  for (let reel = 0; reel < 3; reel++) {
    const column = [];
    for (let row = 0; row < 3; row++) column.push(weightedPick(pool, rng));
    grid.push(column);
  }
  return grid;
}

/**
 * Evaluate a 3x3 grid. Bet is the total stake; each winning payline
 * pays its symbol multiplier against the full bet.
 */
function evaluateSlotGrid(machine, grid, bet) {
  let win = 0;
  let jackpotWon = false;
  let scatterCount = 0;
  const lines = [];
  const isScatter = s => s.id === machine.scatter.id;

  for (const column of grid) {
    for (const symbol of column) {
      if (isScatter(symbol)) scatterCount++;
    }
  }

  machine.paylines.forEach((rows, index) => {
    const syms = rows.map((row, reel) => grid[reel][row]);
    if (syms.some(isScatter)) return;

    const wildCount = syms.filter(s => s.wild).length;
    const nonWild = syms.filter(s => !s.wild);
    let base = null;

    if (wildCount === 3) {
      jackpotWon = true;
      return;
    } else if (wildCount === 2) {
      base = nonWild[0];
    } else if (wildCount === 1) {
      if (nonWild[0].id === nonWild[1].id) base = nonWild[0];
    } else if (syms[0].id === syms[1].id && syms[1].id === syms[2].id) {
      base = syms[0];
    }

    if (base && base.pay) {
      const pay = base.pay * bet;
      win += pay;
      lines.push({ line: index + 1, symbol: base, pay, rows: [...rows] });
    }
  });

  let scatterPay = 0;
  if (scatterCount >= 3) {
    scatterPay = (machine.scatter.pay || 0) * bet;
    win += scatterPay;
  }

  return { win, lines, scatterCount, scatterPay, jackpotWon };
}

/* ---------------- Cards ---------------- */

function cardRankValue(rank) {
  if (rank === 'A') return 14;
  if (rank === 'K') return 13;
  if (rank === 'Q') return 12;
  if (rank === 'J') return 11;
  return parseInt(rank, 10);
}

function handValue(cards) {
  let total = 0;
  let aces = 0;
  for (const card of cards) {
    const value = cardRankValue(card.rank);
    if (value === 14) {
      aces++;
      total += 11;
    } else {
      total += Math.min(value, 10);
    }
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return { total, soft: aces > 0 };
}

function pokerRank(hand) {
  const values = hand.map(card => cardRankValue(card.rank)).sort((a, b) => b - a);
  const suits = hand.map(card => card.suit);
  const flush = suits.every(suit => suit === suits[0]);
  const counts = {};
  for (const value of values) counts[value] = (counts[value] || 0) + 1;
  const groups = Object.entries(counts)
    .map(([value, count]) => ({ value: +value, count }))
    .sort((a, b) => b.count - a.count || b.value - a.value);
  const unique = [...new Set(values)].sort((a, b) => a - b);
  const isWheel = unique.length === 5 && unique[0] === 2 && unique[1] === 3 && unique[2] === 4 && unique[3] === 5 && unique[4] === 14;
  const straight = unique.length === 5 && (unique[4] - unique[0] === 4 || isWheel);
  const royal = flush && straight && unique[4] === 14 && unique[0] === 10;

  if (royal) return 'royal';
  if (flush && straight) return 'straightFlush';
  if (groups[0].count === 4) return 'four';
  if (groups[0].count === 3 && groups[1] && groups[1].count === 2) return 'fullHouse';
  if (flush) return 'flush';
  if (straight) return 'straight';
  if (groups[0].count === 3) return 'three';
  if (groups[0].count === 2 && groups[1] && groups[1].count === 2) return 'twoPair';
  if (groups[0].count === 2 && groups[0].value >= 11) return 'jacks';
  return 'none';
}

/* ---------------- Roulette ---------------- */

function rouletteColor(number) {
  if (number === 0) return 'green';
  return RED_NUMBERS.has(number) ? 'red' : 'black';
}

function rouletteBetWins(key, number) {
  if (key.startsWith('s:')) return Number(key.slice(2)) === number;
  if (number === 0) return false;
  switch (key) {
    case 'red': return RED_NUMBERS.has(number);
    case 'black': return !RED_NUMBERS.has(number);
    case 'odd': return number % 2 === 1;
    case 'even': return number % 2 === 0;
    case 'low': return number <= 18;
    case 'high': return number >= 19;
    case 'dozen1': return number <= 12;
    case 'dozen2': return number >= 13 && number <= 24;
    case 'dozen3': return number >= 25;
    case 'col1': return (number - 1) % 3 === 0;
    case 'col2': return (number - 1) % 3 === 1;
    case 'col3': return (number - 1) % 3 === 2;
    default: return false;
  }
}

function rouletteBetMultiplier(key) {
  if (key.startsWith('s:')) return 36;
  if (key.startsWith('dozen') || key.startsWith('col')) return 3;
  return 2;
}

/* ---------------- Crash ---------------- */

function crashPoint(rng = Math.random) {
  const roll = rng();
  const raw = 0.99 / (1 - roll);
  return Math.min(100, Math.max(1, Math.floor(raw * 100) / 100));
}
