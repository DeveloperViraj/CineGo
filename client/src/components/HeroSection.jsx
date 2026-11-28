import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon, StarIcon, TicketIcon } from 'lucide-react';
import { useAppContext } from '../context/Appcontext';
import { tmdbImage } from '../lib/api';
import { CURRENCY, formatNextShow, formatRuntime, languageLabel, releaseYear } from '../lib/format';
import TrailerModal from './TrailerModal';

const SLIDE_MS = 7000;
const MAX_SLIDES = 6;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// "₹0 fees" stamp that spins slowly — CineGo never adds a booking fee.
const FeeStamp = ({ className = '' }) => (
  <div className={`pointer-events-none select-none ${className}`} aria-hidden="true">
    <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-mint text-ink shadow-[4px_4px_0_0_#0f0f12] ring-2 ring-ink md:h-32 md:w-32">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-[spin_18s_linear_infinite]">
        <defs>
          <path id="stampCircle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text className="fill-ink font-mono text-[9.5px] font-bold uppercase tracking-[0.18em]">
          <textPath href="#stampCircle">No booking fee • No booking fee •</textPath>
        </text>
      </svg>
      <span className="font-display text-3xl font-extrabold leading-none md:text-4xl">₹0</span>
    </div>
  </div>
);

// Home hero: an auto-advancing, swipeable carousel of what's on sale right now.
const HeroSection = () => {
  const { shows } = useAppContext();
  const slides = useMemo(() => shows.filter((m) => m.backdrop).slice(0, MAX_SLIDES), [shows]);
  const count = slides.length;

  const [state, setState] = useState({ active: 0, prev: null, dir: 1 });
  const active = count ? state.active % count : 0;
  const [userPaused, setUserPaused] = useState(prefersReducedMotion);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [trailer, setTrailer] = useState(null);
  const [reach, setReach] = useState(1);
  const paused = userPaused || hoverPaused || focusPaused || tabHidden || !!trailer || count < 2;

  const goTo = useCallback(
    (target, dir) => {
      if (count < 2) return;
      const next = ((target % count) + count) % count;
      setState((s) => {
        const cur = s.active % count;
        if (next === cur) return s;
        return { active: next, prev: cur, dir: dir ?? (next > cur ? 1 : -1) };
      });
    },
    [count]
  );
  const next = useCallback(() => goTo(active + 1, 1), [goTo, active]);
  const prev = useCallback(() => goTo(active - 1, -1), [goTo, active]);

  useEffect(() => {
    setReach((r) => Math.max(r, active + 1));
  }, [active]);

  useEffect(() => {
    const onVis = () => setTabHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const pointer = useRef(null);
  const onPointerDown = (e) => {
    pointer.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e) => {
    const p = pointer.current;
    pointer.current = null;
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? next : prev)();
  };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  };

  if (!count) {
    return (
      <section className="relative flex h-[88vh] min-h-[560px] w-full items-end overflow-hidden md:items-center">
        <picture>
          <source media="(max-width: 767px)" srcSet="/hero-bg-mobile.webp" />
          <img src="/hero-bg.webp" alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink to-transparent" />
        <div className="relative z-10 w-full max-w-3xl animate-fade-in px-6 pb-24 md:px-14 md:pb-0 lg:px-24">
          <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight md:text-7xl">
            From screen to seat <span className="text-marquee">in seconds.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-cream/80">Movies in cinemas now. Zero booking fees, always.</p>
          <Link to="/movies" className="btn-primary mt-8 inline-flex items-center gap-2 rounded-xl px-7 py-3.5">
            Explore movies <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    );
  }

  const position = (i) => {
    if (i === active) return 0;
    if (count < 3) return null;
    if (i === state.prev) return state.dir > 0 ? -100 : 100;
    const rel = (i - active + count) % count;
    if (rel === 1) return 100;
    if (rel === count - 1) return -100;
    return state.dir > 0 ? 100 : -100;
  };

  const upNext = [1, 2, 3]
    .map((k) => slides[(active + k) % count])
    .filter((m, k, arr) => count > k + 1 && arr.indexOf(m) === k);

  return (
    <section
      className="group/hero relative h-[90vh] min-h-[620px] w-full select-none overflow-hidden bg-ink-2"
      style={{ touchAction: 'pan-y' }}
      aria-roledescription="carousel"
      aria-label="Featured movies"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (pointer.current = null)}
      onKeyDown={onKeyDown}
      onFocus={(e) => e.target.matches(':focus-visible') && setFocusPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocusPaused(false)}
    >
      <h1 className="sr-only">CineGo — book movie tickets with zero booking fees</h1>

      {slides.map((m, i) => {
        const x = position(i);
        const isActive = i === active;
        const moving = isActive || i === state.prev;
        const rel = (i - active + count) % count;
        const showImage = isActive || i <= reach || rel === 1;
        // Staggered entrance for the active slide's content (delay via inline style)
        const anim = isActive ? 'animate-fade-in' : '';
        const delay = (ms) => (isActive ? { animationDelay: `${ms}ms` } : undefined);
        return (
          <div
            key={m._id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}: ${m.originalTitle}`}
            aria-hidden={!isActive}
            inert={!isActive}
            className={`absolute inset-0 ${moving ? 'transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(.22,.8,.2,1)]' : ''} ${
              isActive ? 'z-20' : moving ? 'z-10' : 'z-0'
            }`}
            style={
              x === null
                ? { opacity: isActive ? 1 : 0 }
                : { transform: `translate3d(${x}%,0,0)`, visibility: moving ? 'visible' : 'hidden' }
            }
          >
            <div className="absolute inset-0 overflow-hidden">
              {showImage && (
                <img
                  key={isActive ? `kb-${state.active}` : 'still'}
                  src={tmdbImage(m.backdrop, 'w1280')}
                  srcSet={`${tmdbImage(m.backdrop, 'w780')} 780w, ${tmdbImage(m.backdrop, 'w1280')} 1280w`}
                  sizes="100vw"
                  alt=""
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                  decoding="async"
                  draggable="false"
                  className={`h-full w-full object-cover object-[70%_center] ${isActive ? 'animate-ken-burns' : ''}`}
                />
              )}
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/40 to-transparent max-md:from-ink/70 max-md:via-ink/25" />
            <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
            <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-ink/70 to-transparent" />

            <div className="relative z-10 flex h-full items-end px-6 pb-36 md:items-center md:px-14 md:pb-12 lg:px-24">
              <div className="max-w-3xl" onMouseEnter={() => setHoverPaused(true)} onMouseLeave={() => setHoverPaused(false)}>
                <div className={`flex flex-wrap items-center gap-2.5 ${anim}`} style={delay(0)}>
                  <span className="bulbs rounded-lg bg-ink/70 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-marquee">
                    ★ Now showing ★
                  </span>
                  {(m.genres || []).slice(0, 3).map((g) => (
                    <span key={g} className="rounded-full border border-cream/30 bg-ink/40 px-3 py-0.5 font-mono text-[11px] uppercase tracking-wider text-cream/90 backdrop-blur-md">
                      {g}
                    </span>
                  ))}
                </div>

                <h2
                  className={`mt-5 font-display text-5xl font-extrabold leading-[0.92] tracking-[-0.03em] drop-shadow-[0_3px_0_rgba(0,0,0,0.35)] sm:text-6xl lg:text-8xl ${anim}`} style={delay(80)}
                >
                  {m.originalTitle}
                </h2>
                {m.tagline && (
                  <p className={`mt-4 inline-block -rotate-1 rounded-md bg-pop px-3 py-1 text-base font-bold text-ink shadow-[3px_3px_0_0_#0f0f12] md:text-lg ${anim}`} style={delay(140)}>
                    {m.tagline}
                  </p>
                )}

                <div className={`mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[13px] uppercase tracking-wide text-cream/90 ${anim}`} style={delay(180)}>
                  {m.averageRating > 0 && (
                    <span className="flex items-center gap-1 font-bold text-marquee">
                      <StarIcon className="h-4 w-4 fill-marquee" /> {Number(m.averageRating).toFixed(1)}
                    </span>
                  )}
                  {m.runtime > 0 && <span>{formatRuntime(m.runtime)}</span>}
                  {releaseYear(m.releaseDate) && <span>{releaseYear(m.releaseDate)}</span>}
                  {languageLabel(m.original_language) && <span>{languageLabel(m.original_language)}</span>}
                </div>

                <p className={`mt-4 line-clamp-2 max-w-xl text-[15px] leading-relaxed text-cream/85 md:line-clamp-3 md:text-base ${anim}`} style={delay(220)}>
                  {m.description}
                </p>

                <div className={`mt-7 flex flex-wrap items-center gap-4 ${anim}`} style={delay(260)}>
                  <Link to={`/movies/${m._id}`} className="btn-primary flex items-center gap-2 rounded-xl px-7 py-3.5 text-base">
                    <TicketIcon className="h-5 w-5" /> Book tickets
                  </Link>
                  {m.trailer && (
                    <button onClick={() => setTrailer(m)} className="btn-ghost flex items-center gap-2 rounded-xl px-6 py-3">
                      <PlayIcon className="h-5 w-5 fill-cream" /> Trailer
                    </button>
                  )}
                  {(m.minPrice || m.nextShow) && (
                    <span className="font-mono text-xs uppercase tracking-wide text-cream/80 max-sm:w-full">
                      {m.minPrice ? (
                        <>
                          from <b className="text-marquee">{CURRENCY}{m.minPrice}</b> all-in
                        </>
                      ) : null}
                      {m.minPrice && m.nextShow ? ' · ' : ''}
                      {m.nextShow ? `next ${formatNextShow(m.nextShow)}` : ''}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <FeeStamp className="absolute right-6 top-24 z-30 hidden md:block lg:right-24 lg:top-28" />

      {count > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Previous movie"
            className="absolute left-4 top-1/2 z-30 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-xl border-2 border-cream/70 bg-ink/50 opacity-0 backdrop-blur-md transition hover:bg-marquee hover:text-ink focus-visible:opacity-100 group-hover/hero:opacity-100 md:flex"
          >
            <ChevronLeftIcon className="h-6 w-6" />
          </button>
          <button
            onClick={next}
            aria-label="Next movie"
            className="absolute right-4 top-1/2 z-30 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-xl border-2 border-cream/70 bg-ink/50 opacity-0 backdrop-blur-md transition hover:bg-marquee hover:text-ink focus-visible:opacity-100 group-hover/hero:opacity-100 md:flex"
          >
            <ChevronRightIcon className="h-6 w-6" />
          </button>

          <div className="absolute inset-x-0 bottom-24 z-30 flex items-end justify-between gap-6 px-6 md:bottom-28 md:px-14 lg:px-24">
            <div className="flex items-center gap-3" onMouseEnter={() => setHoverPaused(true)} onMouseLeave={() => setHoverPaused(false)}>
              <button
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? 'Play slideshow' : 'Pause slideshow'}
                className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-cream/70 bg-ink/50 backdrop-blur-md transition hover:bg-marquee hover:text-ink"
              >
                {userPaused ? <PlayIcon className="h-4 w-4 fill-current" /> : <PauseIcon className="h-4 w-4 fill-current" />}
              </button>
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose a featured movie">
                {slides.map((m, i) => (
                  <button
                    key={m._id}
                    role="tab"
                    aria-selected={i === active}
                    aria-label={`Show ${m.originalTitle}`}
                    onClick={() => goTo(i)}
                    className={`relative h-2 overflow-hidden rounded-full bg-cream/25 transition-all duration-300 hover:bg-cream/40 ${i === active ? 'w-14' : 'w-6'}`}
                  >
                    {i === active && (
                      <span
                        key={`p-${state.active}`}
                        className="animate-hero-progress absolute inset-0 rounded-full bg-marquee"
                        style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                        onAnimationEnd={next}
                      />
                    )}
                  </button>
                ))}
              </div>
              <span className="ml-1 font-mono text-xs font-bold tabular-nums text-cream/80">
                {String(active + 1).padStart(2, '0')}/{String(count).padStart(2, '0')}
              </span>
            </div>

            {upNext.length > 0 && (
              <div className="hidden items-end gap-3 lg:flex" aria-label="Up next">
                <span className="mb-1 mr-1 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-marquee">Up next →</span>
                {upNext.map((m, k) => (
                  <button
                    key={m._id}
                    onClick={() => goTo(slides.indexOf(m), 1)}
                    style={{ '--r': `${k % 2 ? 2 : -2}deg`, transform: `rotate(${k % 2 ? 2 : -2}deg)` }}
                    className="group/thumb relative aspect-video w-40 overflow-hidden rounded-lg border-2 border-cream/80 shadow-[4px_4px_0_0_#0f0f12] transition hover:-translate-y-1 hover:border-marquee"
                    aria-label={`Show ${m.originalTitle}`}
                  >
                    <img src={tmdbImage(m.backdrop, 'w300')} alt="" loading="lazy" className="h-full w-full object-cover" />
                    <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/90 to-transparent px-2 pb-1 pt-5 text-left text-xs font-bold">
                      {m.originalTitle}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      <p className="sr-only" aria-live={paused ? 'polite' : 'off'}>
        {`Slide ${active + 1} of ${count}: ${slides[active]?.originalTitle || ''}`}
      </p>

      {trailer && <TrailerModal url={trailer.trailer} title={trailer.originalTitle} onClose={() => setTrailer(null)} />}
    </section>
  );
};

export default HeroSection;
