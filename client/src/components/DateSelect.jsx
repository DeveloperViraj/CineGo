import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClockIcon } from 'lucide-react';
import { CURRENCY, dayLabel, formatTime, parseDay } from '../lib/format';
import { fillLabel } from '../lib/seats';
import { priceCalendar, isSaverSlot } from '../lib/prices';

// Pick a date, then a showtime — clicking a showtime goes straight to seat selection.
const DateSelect = ({ datetime = {}, id, loading = false }) => {
  const navigate = useNavigate();
  const dates = useMemo(() => Object.keys(datetime).sort(), [datetime]);
  const [picked, setPicked] = useState(null);
  const selected = picked && datetime[picked] ? picked : dates[0];
  const prices = useMemo(() => priceCalendar(datetime), [datetime]);

  const goToSeats = (date, showId) =>
    navigate(`/movies/${id}/${date}${showId ? `?show=${showId}` : ''}`);

  return (
    <section id="dates" className="scroll-mt-28 pt-16">
      <div className="relative overflow-hidden rounded-lg border border-line bg-ink-2 p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-4xl md:text-5xl">Pick your show</h2>
          {!loading && prices.saving > 0 && prices.firstCheapest && (
            <button
              onClick={() => setPicked(prices.firstCheapest)}
              className="rounded-full border border-mint/40 px-3.5 py-1.5 text-left text-xs text-mint transition hover:border-mint"
            >
              Save up to {CURRENCY}
              {prices.saving}: from {CURRENCY}
              {prices.lowest} on{' '}
              {parseDay(prices.firstCheapest).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
            </button>
          )}
        </div>

        {loading ? (
          <div className="mt-6 flex gap-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="skeleton h-20 w-16 rounded-md" />
            ))}
          </div>
        ) : dates.length === 0 ? (
          <p className="mt-4 text-cream/70">
            No upcoming shows for this movie right now. New showtimes are added automatically every day.
          </p>
        ) : (
          <>
            <div className="no-scrollbar mt-6 flex gap-3 overflow-x-auto pb-1">
              {dates.map((date) => {
                const d = parseDay(date);
                const active = selected === date;
                const cheapest = prices.cheapestDates.has(date);
                return (
                  <button
                    key={date}
                    onClick={() => setPicked(date)}
                    className={`flex h-[92px] w-16 shrink-0 flex-col items-center justify-center rounded-md border text-center transition ${
                      active ? 'border-marquee bg-marquee text-ink' : 'border-line text-cream hover:border-cream/50'
                    }`}
                  >
                    <span className="font-mono text-[10px] font-medium uppercase opacity-70">
                      {dayLabel(d) === 'Tomorrow' ? 'Tmrw' : dayLabel(d)}
                    </span>
                    <span className="font-display text-3xl leading-none">{d.getDate()}</span>
                    <span className="font-mono text-[10px] uppercase opacity-70">{d.toLocaleDateString('en-IN', { month: 'short' })}</span>
                    {prices.minByDate[date] != null && (
                      <span className={`mt-1 font-mono text-[10px] ${active ? 'text-ink/70' : cheapest ? 'text-mint' : 'text-cream/45'}`}>
                        {CURRENCY}
                        {prices.minByDate[date]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {(datetime[selected] || []).map((slot) => (
                <button
                  key={slot.showId}
                  onClick={() => goToSeats(selected, slot.showId)}
                  className="group flex items-center gap-2 rounded-md border border-line bg-ink px-4 py-2.5 font-mono text-sm transition hover:border-marquee hover:text-marquee"
                >
                  <ClockIcon className="h-4 w-4 opacity-60" />
                  <span className="font-medium">{formatTime(slot.time)}</span>
                  {slot.price ? (
                    <span className="text-xs opacity-60">
                      {CURRENCY}
                      {slot.price}
                    </span>
                  ) : null}
                  {isSaverSlot(slot, datetime[selected]) && (
                    <span className="font-sans text-[10px] font-semibold uppercase tracking-wide text-mint">Saver</span>
                  )}
                  {fillLabel(slot.booked, slot.capacity) && (
                    <span className={`font-sans text-[10px] font-semibold uppercase tracking-wide ${fillLabel(slot.booked, slot.capacity).tone}`}>
                      {fillLabel(slot.booked, slot.capacity).text}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default DateSelect;
