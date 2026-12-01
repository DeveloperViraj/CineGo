// Seat map helpers shared by the seat page and showtime badges.
// Layout: rows A (closest to the screen) … L, 9 seats per row, aisle after seat 4.

export const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
export const SEATS_PER_ROW = 9;
export const CAPACITY = ROWS.length * SEATS_PER_ROW;
export const MAX_SEATS = 5;

// The "sweet spot": about 60% of the way back, dead centre.
const IDEAL_ROW = 7; // H
const CENTRE = 5;

export const parseSeat = (id) => ({ row: ROWS.indexOf(id[0]), col: Number(id.slice(1)) });

function blockScore(rowIdx, cols) {
  const centre = (cols[0] + cols[cols.length - 1]) / 2;
  const crossesAisle = cols[0] <= 4 && cols[cols.length - 1] >= 5;
  return Math.abs(rowIdx - IDEAL_ROW) * 1.0 + Math.abs(centre - CENTRE) * 0.8 + (crossesAisle ? 1.5 : 0);
}

// Pick the best `n` free seats: a contiguous block nearest the sweet spot.
// Falls back to the best individual seats if no block of that size is free.
export function bestSeats(occupied, n) {
  const taken = new Set(occupied);
  let best = null;
  ROWS.forEach((row, r) => {
    for (let start = 1; start + n - 1 <= SEATS_PER_ROW; start++) {
      const cols = Array.from({ length: n }, (_, k) => start + k);
      if (cols.some((c) => taken.has(`${row}${c}`))) continue;
      const score = blockScore(r, cols);
      if (!best || score < best.score) best = { score, seats: cols.map((c) => `${row}${c}`) };
    }
  });
  if (best) return best.seats;

  const singles = [];
  ROWS.forEach((row, r) => {
    for (let c = 1; c <= SEATS_PER_ROW; c++) {
      const id = `${row}${c}`;
      if (!taken.has(id)) singles.push({ id, score: blockScore(r, [c]) });
    }
  });
  return singles.sort((a, b) => a.score - b.score).slice(0, n).map((s) => s.id);
}

// "Filling fast" style label for a showtime, or null.
export function fillLabel(booked = 0, capacity = CAPACITY) {
  if (!capacity) return null;
  if (booked >= capacity) return { text: 'Sold out', tone: 'text-cream/45' };
  const ratio = booked / capacity;
  if (ratio >= 0.85) return { text: 'Almost full', tone: 'text-pop' };
  if (ratio >= 0.6) return { text: 'Filling fast', tone: 'text-marquee' };
  return null;
}

// Plain-language verdict for a seat position.
export function seatVerdict(id) {
  const { row, col } = parseSeat(id);
  const side = Math.abs(col - CENTRE);
  if (row <= 2) return 'Front rows — big and loud, a bit of neck tilt';
  if (row >= 10) return 'Back rows — the whole screen in view';
  if (side >= 3) return 'Side view — good, slightly angled';
  if (Math.abs(row - IDEAL_ROW) <= 2) return 'Sweet spot — centred and perfectly framed';
  return 'Great view — comfortably centred';
}
