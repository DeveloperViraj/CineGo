import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ShuffleIcon, StarIcon, TicketIcon, XIcon } from 'lucide-react';
import { tmdbImage } from '../lib/api';
import { CURRENCY, formatNextShow } from '../lib/format';

const ITEM_H = 300; // px height of one poster in the reel window
const SPIN_MS = 2600;

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// "Surprise me": a reel of posters that rolls and stops on a random movie.
const SpinReel = ({ movies, onClose }) => {
  const pool = useMemo(() => movies.filter((m) => m.primaryImage), [movies]);
  const [strip, setStrip] = useState([]);
  const [offset, setOffset] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  const timer = useRef(null);
  const target = useRef(null);

  // Reveal the winner when the reel stops (timer is only a fallback)
  const land = useCallback(() => {
    clearTimeout(timer.current);
    if (!target.current) return;
    setSpinning(false);
    setWinner(target.current);
    target.current = null;
  }, []);

  const spin = useCallback(() => {
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    target.current = pick;
    // A run of random posters that ends on the winner
    const run = Array.from({ length: 24 }, () => pool[Math.floor(Math.random() * pool.length)]);
    const next = [...run, pick];
    setWinner(null);
    setSpinning(true);
    setStrip(next);
    setOffset(0);
    // Let the reel render at the top, then roll it down to the last poster
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setOffset(-(next.length - 1) * ITEM_H))
    );
    clearTimeout(timer.current);
    timer.current = setTimeout(land, reducedMotion() ? 0 : SPIN_MS + 700);
  }, [pool, land]);

  useEffect(() => {
    spin();
    return () => clearTimeout(timer.current);
  }, [spin]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label="Surprise me">
      <div
        className="relative w-full max-w-sm rounded-lg border border-line bg-ink-2 p-6 shadow-2xl shadow-black/60"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute right-3 top-3 rounded-full p-1.5 text-cream/60 transition hover:bg-cream/10 hover:text-cream" aria-label="Close">
          <XIcon className="h-5 w-5" />
        </button>
        <p className="kicker">Can&apos;t decide?</p>
        <h2 className="mt-1 font-display text-4xl">Tonight we&apos;re watching</h2>

        {/* Reel window */}
        <div className="relative mx-auto mt-5 w-[200px] overflow-hidden rounded-md bg-ink ring-1 ring-line" style={{ height: ITEM_H }}>
          <div
            className="will-change-transform"
            onTransitionEnd={land}
            style={{
              transform: `translate3d(0, ${offset}px, 0)`,
              transition: offset === 0 || reducedMotion() ? 'none' : `transform ${SPIN_MS}ms cubic-bezier(.12,.75,.15,1)`,
            }}
          >
            {strip.map((m, i) => (
              <img
                key={`${m._id}-${i}`}
                src={tmdbImage(m.primaryImage, 'w342')}
                alt=""
                draggable="false"
                className="block w-full object-cover"
                style={{ height: ITEM_H }}
              />
            ))}
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/60 via-transparent to-ink/60" />
        </div>

        <div className="mt-4 min-h-[112px] text-center" aria-live="polite">
          {winner ? (
            <div className="animate-fade-in">
              <p className="font-display text-4xl leading-none">{winner.originalTitle}</p>
              <p className="mt-2 flex items-center justify-center gap-2 text-xs text-cream/65">
                {winner.averageRating > 0 && (
                  <span className="flex items-center gap-1">
                    <StarIcon className="h-3 w-3 fill-marquee text-marquee" /> {Number(winner.averageRating).toFixed(1)}
                  </span>
                )}
                {winner.minPrice ? <span>· {CURRENCY}{winner.minPrice}</span> : null}
                {winner.nextShow ? <span>· {formatNextShow(winner.nextShow)}</span> : null}
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <Link
                  to={`/movies/${winner._id}`}
                  onClick={onClose}
                  className="btn-primary flex items-center gap-2 rounded-md px-5 py-2.5 text-sm"
                >
                  <TicketIcon className="h-4 w-4" /> Book tickets
                </Link>
                <button onClick={spin} className="btn-ghost flex items-center gap-2 rounded-md px-4 py-2.5 text-sm">
                  <ShuffleIcon className="h-4 w-4" /> Another
                </button>
              </div>
            </div>
          ) : (
            <p className="pt-8 text-sm text-cream/50">{spinning ? 'Picking a film…' : ''}</p>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SpinReel;
