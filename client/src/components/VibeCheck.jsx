import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShuffleIcon } from 'lucide-react';
import SectionHeader from './SectionHeader';
import SpinReel from './SpinReel';
import { useAppContext } from '../context/Appcontext';
import { tmdbImage } from '../lib/api';
import { VIBES, moviesForVibe } from '../lib/vibes';

// Browse by mood (each tile shows a still from a film that fits), plus a
// "Surprise me" reel for when nobody can decide.
const VibeCheck = () => {
  const { shows } = useAppContext();
  const [spin, setSpin] = useState(false);

  const vibes = useMemo(() => {
    const used = new Set();
    return VIBES.map((v) => {
      const matches = moviesForVibe(shows, v);
      const withArt = matches.filter((m) => m.backdrop);
      const cover = withArt.find((m) => !used.has(m._id)) || withArt[0];
      if (cover) used.add(cover._id);
      return { ...v, count: matches.length, cover };
    }).filter((v) => v.count > 0 && v.cover);
  }, [shows]);

  if (!shows.length) return null;

  return (
    <section className="px-6 py-12 md:px-14 lg:px-24">
      <SectionHeader title="In the mood for…" />

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {vibes.map((v) => (
          <Link
            key={v.id}
            to={`/movies?vibe=${v.id}`}
            className="group relative aspect-[16/10] overflow-hidden rounded-md ring-1 ring-line transition hover:ring-cream/40"
          >
            <img
              src={tmdbImage(v.cover.backdrop, 'w780')}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 md:p-5">
              <div>
                <p className="font-display text-3xl leading-none md:text-5xl">{v.label}</p>
                <p className="mt-1 text-xs text-cream/70">
                  {v.count} film{v.count === 1 ? '' : 's'}
                </p>
              </div>
              <ArrowRight className="mb-1 h-5 w-5 shrink-0 text-cream/60 transition group-hover:translate-x-0.5 group-hover:text-marquee max-sm:hidden" />
            </div>
          </Link>
        ))}

        <button
          onClick={() => setSpin(true)}
          className="group flex aspect-[16/10] flex-col justify-between rounded-md border border-dashed border-cream/30 p-3 text-left transition hover:border-marquee md:p-5"
        >
          <ShuffleIcon className="h-6 w-6 text-marquee md:h-7 md:w-7" />
          <span>
            <span className="block font-display text-3xl leading-none md:text-5xl">Can&apos;t decide?</span>
            <span className="mt-1 block text-xs text-cream/70 group-hover:text-marquee">Surprise me</span>
          </span>
        </button>
      </div>

      {spin && <SpinReel movies={shows} onClose={() => setSpin(false)} />}
    </section>
  );
};

export default VibeCheck;
