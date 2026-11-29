import { StarIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { tmdbImage } from '../lib/api';
import { CURRENCY, formatRuntime, formatNextShow, releaseYear } from '../lib/format';

// Poster card used in every movie grid and rail.
const MovieCard = ({ movie, index = 0, eager = false }) => {
  const poster = movie.primaryImage;
  const meta = [releaseYear(movie.releaseDate), (movie.genres || []).slice(0, 2).join(' / '), formatRuntime(movie.runtime)]
    .filter(Boolean)
    .join(' · ');

  return (
    <Link
      to={`/movies/${movie._id}`}
      className="group block w-full animate-fade-in focus:outline-none"
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-ink-3 ring-1 ring-line transition duration-300 group-hover:ring-cream/40 group-focus-visible:ring-2 group-focus-visible:ring-marquee">
        <img
          src={tmdbImage(poster, 'w342')}
          srcSet={`${tmdbImage(poster, 'w185')} 185w, ${tmdbImage(poster, 'w342')} 342w, ${tmdbImage(poster, 'w500')} 500w`}
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 220px"
          alt={`${movie.originalTitle} poster`}
          loading={eager || index < 6 ? 'eager' : 'lazy'}
          decoding="async"
          draggable="false"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.srcset = '';
            e.currentTarget.src = '/fallback-image.svg';
          }}
        />

        {movie.averageRating > 0 && (
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-sm bg-ink/80 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-cream backdrop-blur-sm">
            <StarIcon className="h-3 w-3 fill-marquee text-marquee" />
            {Number(movie.averageRating).toFixed(1)}
          </span>
        )}
      </div>

      <p className="mt-3 truncate text-[15px] font-semibold leading-tight transition group-hover:text-marquee" title={movie.originalTitle}>
        {movie.originalTitle}
      </p>
      <p className="mt-1 truncate text-xs text-cream/50">{meta}</p>
      {(movie.minPrice || movie.nextShow) && (
        <p className="mt-1.5 truncate text-xs text-cream/70">
          {movie.minPrice ? (
            <span className="font-semibold text-cream">
              {CURRENCY}
              {movie.minPrice}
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
    <div className="skeleton aspect-[2/3] rounded-md" />
    <div className="skeleton mt-3 h-4 w-3/4 rounded" />
    <div className="skeleton mt-2 h-3 w-1/2 rounded" />
  </div>
);

export const movieGridClass =
  'grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6';

export default MovieCard;
