import { Link } from 'react-router-dom';
import { assets } from '../assets/assets';

const Footer = () => {
  return (
    <footer className="relative mt-16 overflow-hidden border-t-2 border-cream/10">
      <div className="grid gap-10 px-6 pb-8 pt-14 md:grid-cols-[1.4fr_1fr_1fr] md:px-14 lg:px-24">
        <div className="flex max-w-sm flex-col gap-4">
          <img src="/navlogo.webp" alt="CineGo" width="128" height="45" loading="lazy" className="h-auto w-28 sm:w-32" />
          <p className="text-sm leading-relaxed text-cream/65">
            Movie tickets without the fee games. What&apos;s playing is refreshed every day, the price you see is the
            price you pay, and booking takes seconds.
          </p>
          <span className="sticker w-fit -rotate-2 bg-mint">₹0 booking fee pledge</span>
          <div className="mt-1 flex flex-wrap gap-3">
            <img src={assets.googlePlay} loading="lazy" className="w-24 opacity-90 sm:w-28" alt="Get it on Google Play" />
            <img src={assets.appStore} loading="lazy" className="w-24 opacity-90 sm:w-28" alt="Download on the App Store" />
          </div>
        </div>

        <div className="flex flex-col gap-2.5 font-mono text-[13px] uppercase tracking-wide text-cream/65">
          <p className="mb-1 text-[11px] font-bold tracking-[0.25em] text-pop">✦ Explore</p>
          <Link to="/" className="transition hover:text-marquee">Home</Link>
          <Link to="/movies" className="transition hover:text-marquee">Movies</Link>
          <Link to="/my-bookings" className="transition hover:text-marquee">My bookings</Link>
          <Link to="/favourites" className="transition hover:text-marquee">Favourites</Link>
        </div>

        <div className="flex flex-col gap-2.5 font-mono text-[13px] uppercase tracking-wide text-cream/65">
          <p className="mb-1 text-[11px] font-bold tracking-[0.25em] text-pop">✦ Say hi</p>
          <a href="tel:+1234567890" className="transition hover:text-marquee">+1-234-567-890</a>
          <a href="mailto:contact@example.com" className="normal-case transition hover:text-marquee">contact@example.com</a>
        </div>
      </div>

      {/* Giant outlined wordmark */}
      <p
        aria-hidden="true"
        className="pointer-events-none select-none px-4 text-center font-display text-[22vw] font-extrabold leading-[0.8] tracking-[-0.05em] text-transparent [-webkit-text-stroke:2px_rgb(255_244_222/0.16)] md:text-[17vw]"
      >
        CINEGO
      </p>

      <div className="flex flex-col items-center justify-between gap-2 border-t-2 border-cream/10 px-6 py-5 font-mono text-[11px] uppercase tracking-wider text-cream/45 sm:flex-row md:px-14 lg:px-24">
        <p>© {new Date().getFullYear()} CineGo · Made for movie nights</p>
        <p>Movie data &amp; images from TMDB</p>
      </div>
    </footer>
  );
};

export default Footer;
