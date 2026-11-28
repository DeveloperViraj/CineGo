import { useMemo } from 'react';
import { useAppContext } from '../context/Appcontext';

// Tilted "premiere tape" band with an endless scroll of what's playing.
const Ticker = () => {
  const { shows } = useAppContext();
  const row = useMemo(() => {
    const titles = shows.slice(0, 12).map((m) => m.originalTitle);
    const items = titles.length ? titles : ['Now showing', 'Pick your seats', 'Pay in seconds'];
    return [...items, 'Zero booking fees'].flatMap((t) => [t, '✦']);
  }, [shows]);

  return (
    <div className="relative z-30 -mt-7 overflow-hidden py-3" aria-hidden="true">
      <div className="-mx-4 -rotate-[1.4deg] border-y-2 border-ink bg-marquee py-2.5 text-ink shadow-[0_6px_0_0_#ff4f9a] md:py-3">
        <div className="animate-ticker flex w-max whitespace-nowrap font-display text-xl font-extrabold uppercase tracking-tight md:text-[1.7rem]">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center gap-6 pr-6">
              {row.map((t, i) => (
                <span key={i} className={t === '✦' ? 'text-pop' : ''}>
                  {t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Ticker;
