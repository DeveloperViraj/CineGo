import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { dayLabel } from '../lib/format';

const ymdLocal = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// "Book by date": a paper ticket with notched edges and a perforation line.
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
      <div className="ticket flex flex-col gap-5 rounded-lg bg-cream px-6 py-5 text-ink md:flex-row md:items-center md:justify-between md:px-10 md:py-6">
        <div className="md:pr-8">
          <p className="font-display text-4xl uppercase md:text-5xl">Book by date</p>
          <p className="mt-1 text-sm text-ink/65">Shows open two weeks ahead.</p>
        </div>
        <div className="hidden self-stretch border-l border-dashed border-ink/30 md:block" />
        <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 md:flex-1 md:justify-end">
          {days.map((d, i) => {
            const label = dayLabel(d);
            return (
              <Link
                key={i}
                to={`/movies?date=${ymdLocal(d)}`}
                className={`flex w-[60px] shrink-0 flex-col items-center rounded-md py-2 transition ${
                  i === 0 ? 'bg-ink text-cream' : 'hover:bg-ink/[0.07]'
                }`}
              >
                <span className={`font-mono text-[10px] font-medium uppercase ${i === 0 ? 'text-marquee' : 'text-ink/55'}`}>
                  {label === 'Tomorrow' ? 'Tmrw' : label}
                </span>
                <span className="font-display text-4xl leading-none">{d.getDate()}</span>
                <span className={`font-mono text-[10px] uppercase ${i === 0 ? 'text-cream/60' : 'text-ink/55'}`}>
                  {d.toLocaleDateString('en-IN', { month: 'short' })}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default QuickDates;
