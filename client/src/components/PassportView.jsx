import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDaysIcon, FilmIcon, LayersIcon, MoonIcon, SunriseIcon, TicketIcon, UsersIcon, WalletIcon } from 'lucide-react';
import { buildPassport } from '../lib/passport';

// Rubber-stamp inks and the small angles real stamps land at
const INKS = ['text-pop border-pop', 'text-sky border-sky', 'text-mint border-mint', 'text-marquee border-marquee'];
const TILTS = [-6, 4, -2, 7, -5, 2, -8, 5, -3, 6, -1, 3];
const BADGE_ICONS = {
  first: TicketIcon,
  owl: MoonIcon,
  bird: SunriseIcon,
  squad: UsersIcon,
  weekend: CalendarDaysIcon,
  saver: WalletIcon,
  hopper: LayersIcon,
  binge: FilmIcon,
};

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'CG';

// Film passport: an ID page, genre stamps and badges from the user's bookings.
const PassportView = ({ bookings, name }) => {
  const p = useMemo(() => buildPassport(bookings), [bookings]);
  const stamped = p.stamps.filter((s) => s.have).length;
  const earned = p.badges.filter((b) => b.earned).length;

  return (
    <div className="mx-auto max-w-5xl">
      {/* ID page */}
      <section className="ticket relative overflow-hidden rounded-lg bg-cream text-ink" style={{ '--notch': '14px' }}>
        <div className="flex items-center justify-between bg-ink px-6 py-2 font-mono text-[10px] uppercase tracking-[0.25em] text-cream/70">
          <span>
            <b className="font-semibold text-marquee">CineGo</b> · Film passport
          </span>
          <span>No. {String(p.count).padStart(4, '0')}</span>
        </div>
        <div className="grid gap-6 p-6 md:grid-cols-[auto_1fr] md:p-8">
          <div className="flex h-28 w-28 items-center justify-center rounded-full bg-ink font-display text-6xl text-marquee">
            {initials(name)}
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-ink/50">Holder</p>
            <p className="font-display text-5xl leading-none">{name || 'Film lover'}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-ink/50">Rank</p>
            <p className="font-display text-3xl leading-none">{p.level.name}</p>
            <div className="mt-3 max-w-md">
              <div className="h-1 overflow-hidden bg-ink/15">
                <div className="h-full bg-ink" style={{ width: `${Math.round(p.progress * 100)}%` }} />
              </div>
              <p className="mt-1.5 text-xs text-ink/60">
                {p.nextLevel
                  ? `${p.nextLevel.min - p.count} more booking${p.nextLevel.min - p.count === 1 ? '' : 's'} to ${p.nextLevel.name}`
                  : 'Top rank reached'}
              </p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 border-t border-dashed border-ink/25 md:grid-cols-4">
          {[
            ['Films', p.uniqueMovies],
            ['Hours watched', p.hours],
            ['Seats booked', p.seats],
            ['Top genre', p.topGenre || '–'],
          ].map(([label, value]) => (
            <div key={label} className="px-6 py-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-ink/50">{label}</p>
              <p className="truncate font-display text-3xl leading-tight">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Genre stamps */}
      <section className="mt-14">
        <div className="flex items-baseline gap-4 border-t border-line pt-5">
          <h2 className="font-display text-4xl md:text-5xl">Stamps</h2>
          <span className="font-mono text-xs text-cream/50">
            {stamped} of {p.stamps.length} genres
          </span>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-5 sm:grid-cols-4 md:grid-cols-6">
          {p.stamps.map((s, i) =>
            s.have ? (
              <div
                key={s.genre}
                style={{ transform: `rotate(${TILTS[i % TILTS.length]}deg)` }}
                className={`flex aspect-square flex-col items-center justify-center rounded-full border-[3px] border-double p-2 text-center opacity-90 ${INKS[i % INKS.length]}`}
                title={`${s.genre}: collected`}
              >
                <span className="font-display text-4xl leading-none">{s.code}</span>
                <span className="mt-1 font-mono text-[9px] uppercase leading-tight tracking-wide">{s.genre}</span>
              </div>
            ) : (
              <div
                key={s.genre}
                className="flex aspect-square flex-col items-center justify-center rounded-full border border-dashed border-cream/15 p-2 text-center text-cream/30"
                title={`See a ${s.genre} film to collect this stamp`}
              >
                <span className="font-mono text-[9px] uppercase leading-tight tracking-wide">{s.genre}</span>
              </div>
            )
          )}
        </div>
      </section>

      {/* Badges */}
      <section className="mt-14">
        <div className="flex items-baseline gap-4 border-t border-line pt-5">
          <h2 className="font-display text-4xl md:text-5xl">Badges</h2>
          <span className="font-mono text-xs text-cream/50">
            {earned} of {p.badges.length}
          </span>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {p.badges.map((b) => {
            const Icon = BADGE_ICONS[b.id] || TicketIcon;
            return (
              <div
                key={b.id}
                className={`rounded-lg border p-4 ${b.earned ? 'border-cream/30 bg-ink-2' : 'border-dashed border-line text-cream/45'}`}
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full border ${
                    b.earned ? 'border-marquee text-marquee' : 'border-cream/20'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <p className="mt-3 font-semibold leading-tight">{b.name}</p>
                <p className="mt-0.5 text-xs text-cream/55">{b.earned ? 'Earned' : b.how}</p>
              </div>
            );
          })}
        </div>
      </section>

      {p.count === 0 && (
        <div className="mt-12 flex flex-col items-center gap-3 text-center">
          <p className="text-cream/65">No stamps yet. Book a show to get your first one.</p>
          <Link to="/movies" className="btn-primary rounded-md px-6 py-3">
            Find a film
          </Link>
        </div>
      )}
    </div>
  );
};

export default PassportView;
