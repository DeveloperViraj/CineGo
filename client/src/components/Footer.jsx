import { Link } from 'react-router-dom';
import { assets } from '../assets/assets';

const Footer = () => {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="grid gap-10 px-6 pb-10 pt-14 md:grid-cols-[1.4fr_1fr_1fr] md:px-14 lg:px-24">
        <div className="flex max-w-sm flex-col gap-4">
          <img src="/navlogo.webp" alt="CineGo" width="128" height="45" loading="lazy" className="h-auto w-28 sm:w-32" />
          <p className="text-sm leading-relaxed text-cream/60">
            Movie tickets without the fee games. Showtimes are refreshed every day, the price you see is the price you
            pay, and booking takes seconds.
          </p>
          <div className="mt-1 flex flex-wrap gap-3">
            <img src={assets.googlePlay} loading="lazy" className="w-24 opacity-80 sm:w-28" alt="Get it on Google Play" />
            <img src={assets.appStore} loading="lazy" className="w-24 opacity-80 sm:w-28" alt="Download on the App Store" />
          </div>
        </div>

        <div className="flex flex-col gap-2.5 text-sm text-cream/65">
          <p className="kicker mb-1">Explore</p>
          <Link to="/" className="w-fit transition hover:text-cream">Home</Link>
          <Link to="/movies" className="w-fit transition hover:text-cream">Movies</Link>
          <Link to="/my-bookings" className="w-fit transition hover:text-cream">My tickets</Link>
          <Link to="/passport" className="w-fit transition hover:text-cream">Film passport</Link>
          <Link to="/favourites" className="w-fit transition hover:text-cream">Favourites</Link>
        </div>

        <div className="flex flex-col gap-2.5 text-sm text-cream/65">
          <p className="kicker mb-1">Contact</p>
          <a href="tel:+1234567890" className="w-fit transition hover:text-cream">+1-234-567-890</a>
          <a href="mailto:contact@example.com" className="w-fit transition hover:text-cream">contact@example.com</a>
        </div>
      </div>

      <div className="flex flex-col items-center justify-between gap-2 border-t border-line px-6 py-5 text-xs text-cream/40 sm:flex-row md:px-14 lg:px-24">
        <p>&copy; {new Date().getFullYear()} CineGo</p>
        <p>Movie data and images from TMDB</p>
      </div>
    </footer>
  );
};

export default Footer;
