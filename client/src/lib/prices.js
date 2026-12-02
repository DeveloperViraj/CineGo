// Price calendar helpers: cheapest days and "saver" showtimes.

const priceOf = (slot) => (Number.isFinite(slot?.price) ? slot.price : Infinity);

// For a { "YYYY-MM-DD": [slots] } map, work out per-day minimums and savers.
export function priceCalendar(datetime = {}) {
  const dates = Object.keys(datetime).sort();
  const minByDate = {};
  let lowest = Infinity;
  let highest = -Infinity;
  for (const d of dates) {
    const prices = (datetime[d] || []).map(priceOf).filter(Number.isFinite);
    if (!prices.length) continue;
    minByDate[d] = Math.min(...prices);
    lowest = Math.min(lowest, ...prices);
    highest = Math.max(highest, ...prices);
  }
  const hasRange = Number.isFinite(lowest) && highest > lowest;
  const cheapestDates = hasRange ? dates.filter((d) => minByDate[d] === lowest) : [];
  return {
    minByDate,
    lowest: Number.isFinite(lowest) ? lowest : null,
    highest: Number.isFinite(highest) ? highest : null,
    saving: hasRange ? highest - lowest : 0,
    cheapestDates: new Set(cheapestDates),
    firstCheapest: cheapestDates[0] || null,
  };
}

// True when this showtime is the cheapest of its day (and the day has a range).
export function isSaverSlot(slot, daySlots = []) {
  const prices = daySlots.map(priceOf).filter(Number.isFinite);
  if (prices.length < 2) return false;
  const min = Math.min(...prices);
  return Math.max(...prices) > min && priceOf(slot) === min;
}
