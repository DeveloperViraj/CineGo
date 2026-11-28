import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { dayLabel } from '../lib/format';

const ymdLocal = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// "Book by date" — a cream paper ticket with notched edges and a perforation line.
const QuickDates = () => {
  const days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        return d;
      }),
    []
  );

  return (
    <section className="px-4 pt-10 md:px-14 lg:px-24">
      <div className="ticket flex flex-col gap-5 rounded-2xl bg-cream px-6 py-5 text-ink md:flex-row md:items-center md:justify-between md:px-10 md:py-6">
        <div className="md:pr-8">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-pop">Admit one ✦ any day</p>
          <p className="mt-1 font-display text-2xl font-extrabold tracking-tight md:text-3xl">Book by date</p>
          <p className="mt-0.5 text-sm text-ink/70">Shows go on sale two weeks ahead.</p>
        </div>
        <div className="hidden self-stretch border-l-2 border-dashed border-ink/25 md:block" />
        <div className="no-scrollbar -mx-1 flex gap-2.5 overflow-x-auto px-1 py-2 md:flex-1 md:justify-end">
          {days.map((d, i) => {
            const label = dayLabel(d);
            return (
              <Link
                key={i}
                to={`/movies?date=${ymdLocal(d)}`}
                className={`flex w-[62px] shrink-0 flex-col items-center rounded-xl border-2 border-ink py-2 transition hover:-translate-y-1 hover:shadow-[3px_3px_0_0_#0f0f12] ${
                  i === 0 ? 'bg-ink text-marquee' : 'bg-white/60 hover:bg-marquee'
                }`}
              >
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider">
                  {label === 'Tomorrow' ? 'Tmrw' : label}
                </span>
                <span className="font-display text-2xl font-extrabold leading-tight">{d.getDate()}</span>
                <span className="font-mono text-[10px] uppercase">{d.toLocaleDateString('en-IN', { month: 'short' })}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default QuickDates;
