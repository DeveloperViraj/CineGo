// Ticket helpers: QR code, "add to calendar" (.ics) and share text.
import qrcode from 'qrcode-generator';
import { formatDateLong, formatTime } from './format';

export const ticketCode = (id = '') => String(id).slice(-8).toUpperCase();

// Inline SVG QR code for the booking (generated locally from the booking id).
export function ticketQrSvg(bookingId) {
  const qr = qrcode(0, 'M');
  qr.addData(`CINEGO-${bookingId}`);
  qr.make();
  return qr.createSvgTag({ cellSize: 3, margin: 0, scalable: true });
}

const icsDate = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsText = (s) => String(s).replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');

// Download a calendar event for the show (works with Google, Apple and Outlook calendars).
export function downloadIcs(booking) {
  const { show } = booking;
  const movie = show.movie;
  const start = new Date(show.showDateTime);
  const end = new Date(start.getTime() + (Number(movie.runtime) || 150) * 60000 + 15 * 60000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CineGo//Tickets//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${booking._id}@cinego`,
    `DTSTAMP:${icsDate(Date.now())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsText(`${movie.originalTitle} (CineGo)`)}`,
    `DESCRIPTION:${icsText(`Seats ${booking.bookedseats.join(', ')} · Ticket #${ticketCode(booking._id)} · Booked on CineGo`)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT1H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsText(`${movie.originalTitle} starts in an hour`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${movie.originalTitle.replace(/[^\w]+/g, '-').toLowerCase()}-cinego.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// Share the plan (native share sheet on phones, clipboard elsewhere). Returns 'shared' | 'copied'.
export async function shareBooking(booking) {
  const { show } = booking;
  const movie = show.movie;
  const url = `${window.location.origin}/movies/${movie._id}`;
  const text = `${movie.originalTitle}, ${formatDateLong(show.showDateTime)} at ${formatTime(show.showDateTime)}. Seats ${booking.bookedseats.join(', ')}. Booked on CineGo.`;
  if (navigator.share) {
    try {
      await navigator.share({ title: movie.originalTitle, text, url });
      return 'shared';
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
    }
  }
  await navigator.clipboard?.writeText(`${text} ${url}`);
  return 'copied';
}
