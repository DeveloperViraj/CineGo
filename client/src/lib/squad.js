// Going with friends: split the bill and send the plan.
import { CURRENCY, formatDateLong, formatTime } from './format';

export function seatLink({ movieId, date, showId, seats }) {
  const qs = new URLSearchParams({ show: showId, ...(seats?.length ? { seats: seats.join(',') } : {}) });
  return `${window.location.origin}/movies/${movieId}/${date}?${qs}`;
}

export function squadMessage({ title, time, seats = [], price, url }) {
  const lines = [
    `Let's watch *${title}*`,
    `${formatDateLong(time)} at ${formatTime(time)}`,
    seats.length ? `Seats ${seats.join(', ')}` : null,
    price ? `${CURRENCY}${price} each, no booking fee on CineGo` : null,
    url,
  ];
  return lines.filter(Boolean).join('\n');
}

export const whatsappUrl = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// Split an amount fairly between `people` (any rupee remainder goes to the first few).
export function splitAmount(total, people) {
  const n = Math.max(1, people);
  const base = Math.floor(total / n);
  const extra = total - base * n;
  return Array.from({ length: n }, (_, i) => base + (i < extra ? 1 : 0));
}
