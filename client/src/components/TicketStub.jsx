import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlusIcon, Share2Icon } from 'lucide-react';
import toast from 'react-hot-toast';
import { tmdbImage } from '../lib/api';
import { CURRENCY, formatRuntime, formatTime } from '../lib/format';
import { downloadIcs, shareBooking, ticketCode, ticketQrSvg } from '../lib/ticket';

// A collectible paper ticket: perforated tear-off stub with a QR code.
const TicketStub = ({ booking, remaining, isPast }) => {
  const { show } = booking;
  const movie = show.movie;
  const when = new Date(show.showDateTime);
  const qr = useMemo(() => (booking.isPaid ? ticketQrSvg(booking._id) : ''), [booking._id, booking.isPaid]);
  const pending = !booking.isPaid && remaining > 0 && booking.paymentLink;
  const expired = !booking.isPaid && !pending;

  const stamp = isPast && booking.isPaid ? { text: 'Watched', cls: 'border-pop text-pop' } : expired ? { text: 'Expired', cls: 'border-ink/45 text-ink/45' } : pending ? { text: 'Unpaid', cls: 'border-pop text-pop' } : null;

  const onShare = async () => {
    const r = await shareBooking(booking);
    if (r === 'copied') toast.success('Ticket details copied');
  };

  return (
    <div className={`flex flex-col gap-2 ${isPast ? 'opacity-80' : ''}`}>
      <article
        className="ticket-stub-mask relative overflow-hidden rounded-lg bg-cream text-ink"
        style={{ '--stub': '124px' }}
      >
        <div className="flex items-center justify-between bg-ink px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-cream/70">
          <span>
            <b className="font-semibold text-marquee">CineGo</b> · Admit {booking.bookedseats.length}
          </span>
          <span className="max-sm:hidden">No booking fee</span>
        </div>

        <div className="flex">
          <div className="flex min-w-0 flex-1 gap-4 p-4">
            <Link to={`/movies/${movie._id}`} className="shrink-0 max-sm:hidden">
              <img
                src={tmdbImage(movie.primaryImage, 'w185')}
                alt=""
                className="aspect-[2/3] w-20 rounded-sm object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/fallback-image.svg';
                }}
              />
            </Link>
            <div className="min-w-0">
              <h2 className="truncate font-display text-3xl leading-none md:text-4xl">
                {movie.originalTitle}
              </h2>
              <p className="mt-1 text-xs text-ink/60">
                {(movie.genres || []).slice(0, 2).join(' / ')}
                {movie.runtime > 0 ? ` · ${formatRuntime(movie.runtime)}` : ''}
              </p>
              <div className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-1">
                <div>
                  <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-ink/50">Date</p>
                  <p className="font-display text-2xl leading-none">
                    {when.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-ink/50">Time</p>
                  <p className="font-display text-2xl leading-none">{formatTime(when)}</p>
                </div>
                <div>
                  <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-ink/50">Paid</p>
                  <p className="font-display text-2xl leading-none">
                    {CURRENCY}
                    {booking.amount}
                  </p>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {booking.bookedseats.map((s) => (
                  <span key={s} className="rounded-sm bg-ink px-1.5 py-0.5 font-mono text-xs text-cream">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Tear-off stub */}
          <div className="flex shrink-0 flex-col items-center justify-center gap-1.5 border-l border-dashed border-ink/30 p-3" style={{ width: 'var(--stub)' }}>
            {qr ? (
              <div className="h-20 w-20 [&_svg]:h-full [&_svg]:w-full" aria-label="Ticket QR code" role="img" dangerouslySetInnerHTML={{ __html: qr }} />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-sm border border-dashed border-ink/30 text-center font-mono text-[9px] uppercase text-ink/50">
                QR after payment
              </div>
            )}
            <p className="font-mono text-[10px] tracking-wider">#{ticketCode(booking._id)}</p>
          </div>
        </div>

        {stamp && (
          <span
            className={`pointer-events-none absolute right-[140px] top-1/2 -translate-y-1/2 -rotate-6 rounded-sm border-2 px-3 py-0.5 font-display text-3xl opacity-70 max-sm:right-[130px] max-sm:text-xl ${stamp.cls}`}
          >
            {stamp.text}
          </span>
        )}
      </article>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2 px-1">
        {pending && (
          <>
            <a href={booking.paymentLink} className="btn-primary rounded-md px-4 py-1.5 text-sm">
              Pay now
            </a>
            <span className="font-mono text-xs text-cream/60">
              Seats held {Math.floor(remaining / 60000)}:{String(Math.floor((remaining % 60000) / 1000)).padStart(2, '0')}
            </span>
          </>
        )}
        {booking.isPaid && !isPast && (
          <button
            onClick={() => downloadIcs(booking)}
            className="flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-xs font-medium text-cream/80 transition hover:border-cream/50 hover:text-cream"
          >
            <CalendarPlusIcon className="h-4 w-4" /> Add to calendar
          </button>
        )}
        {booking.isPaid && (
          <button
            onClick={onShare}
            className="flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-xs font-medium text-cream/80 transition hover:border-cream/50 hover:text-cream"
          >
            <Share2Icon className="h-4 w-4" /> Share
          </button>
        )}
      </div>
    </div>
  );
};

export default TicketStub;
