import { StarIcon, TicketIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { tmdbImage } from '../lib/api';
import { CURRENCY, formatRuntime, formatNextShow, releaseYear } from '../lib/format';

// Each card gets its own pop colour for the hover block-shadow
const POPS = ['#ffd60a', '#ff4f9a', '#3cf0c5', '#59a8ff'];

// Poster card used in every movie grid and rail.
const MovieCard = ({ movie, index = 0, eager = false }) => {
  const poster = movie.primaryImage;
  const meta = [releaseYear(movie.releaseDate), (movie.genres || []).slice(0, 2).join(' / '), formatRuntime(movie.runtime)]
    .filter(Boolean)
    .join(' · ');
  const pop = POPS[index % POPS.length];
  const tilt = index % 2 ? '1.2deg' : '-1.2deg';

  return (
    <Link
      to={`/movies/${movie._id}`}
      className="group block w-full animate-fade-in rounded-2xl focus:outline-none"
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms`, '--pop': pop, '--tilt': tilt }}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border-2 border-cream/10 bg-ink-3 transition duration-200 group-hover:-translate-y-1.5 group-hover:rotate-[var(--tilt)] group-hover:border-ink group-hover:shadow-[7px_7px_0_0_var(--pop)] group-focus-visible:border-marquee">
        <img
          src={tmdbImage(poster, 'w342')}
          srcSet={`${tmdbImage(poster, 'w185')} 185w, ${tmdbImage(poster, 'w342')} 342w, ${tmdbImage(poster, 'w500')} 500w`}
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 220px"
          alt={`${movie.originalTitle} poster`}
          loading={eager || index < 6 ? 'eager' : 'lazy'}
          decoding="async"
          draggable="false"
          className="h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.srcset = '';
            e.currentTarget.src = '/fallback-image.svg';
          }}
        />

        {movie.averageRating > 0 && (
          <span className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-md border border-ink bg-marquee px-1.5 py-0.5 font-mono text-[11px] font-bold text-ink shadow-[2px_2px_0_0_#0f0f12]">
            <StarIcon className="h-3 w-3 fill-ink" />
            {Number(movie.averageRating).toFixed(1)}
          </span>
        )}

        <div className="absolute inset-x-0 bottom-0 flex translate-y-3 items-end bg-gradient-to-t from-black/85 via-black/30 to-transparent p-3 pt-14 opacity-0 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 max-md:hidden">
          <span className="btn-primary flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm">
            <TicketIcon className="h-4 w-4" /> Book tickets
          </span>
        </div>
      </div>

      <p className="mt-3 truncate font-display text-[17px] font-bold leading-tight transition group-hover:text-marquee" title={movie.originalTitle}>
        {movie.originalTitle}
      </p>
      <p className="mt-1 truncate font-mono text-[11px] uppercase tracking-wide text-cream/55">{meta}</p>
      {(movie.minPrice || movie.nextShow) && (
        <p className="mt-1.5 truncate font-mono text-[11px] uppercase tracking-wide text-cream/75">
          {movie.minPrice ? (
            <span className="font-bold text-mint">
              {CURRENCY}
              {movie.minPrice} all-in
            </span>
          ) : null}
          {movie.minPrice && movie.nextShow ? ' · ' : ''}
          {movie.nextShow ? formatNextShow(movie.nextShow) : ''}
        </p>
      )}
    </Link>
  );
};

export const MovieCardSkeleton = () => (
  <div className="w-full">
    <div className="skeleton aspect-[2/3] rounded-2xl" />
    <div className="skeleton mt-3 h-4 w-3/4 rounded" />
    <div className="skeleton mt-2 h-3 w-1/2 rounded" />
  </div>
);

export const movieGridClass =
  'grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6';

export default MovieCard;
