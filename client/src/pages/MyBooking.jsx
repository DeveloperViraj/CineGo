import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useClerk } from '@clerk/clerk-react';
import { TicketIcon } from 'lucide-react';
import TicketStub from '../components/TicketStub';
import { useAppContext } from '../context/Appcontext';
import { SEAT_HOLD_MINUTES } from '../lib/format';

const holdEndsAt = (b) => new Date(b.createdAt).getTime() + SEAT_HOLD_MINUTES * 60 * 1000;

function useNow(active) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

const MyBooking = () => {
  const { axios, authHeaders, user } = useAppContext();
  const { openSignIn, loaded: clerkLoaded } = useClerk();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const getBookings = useCallback(async () => {
    try {
      const { data } = await axios.get('/api/user/userbookings', { headers: await authHeaders() });
      if (data.success) setBookings((data.bookings || []).filter((b) => b.show?.movie));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [axios, authHeaders]);

  useEffect(() => {
    if (user) getBookings();
  }, [user, getBookings]);

  // Right after Stripe redirects back, the webhook may take a few seconds:
  // poll while a recent booking is still unpaid.
  const now = useNow(bookings.some((b) => !b.isPaid));
  const awaiting = bookings.some((b) => !b.isPaid && now - new Date(b.createdAt).getTime() < 3 * 60 * 1000);
  useEffect(() => {
    if (!awaiting) return;
    const t = setInterval(getBookings, 4000);
    return () => clearInterval(t);
  }, [awaiting, getBookings]);

  if (clerkLoaded && !user) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 pt-24 text-center">
        <TicketIcon className="h-10 w-10 text-marquee" />
        <p className="font-display text-5xl">Your tickets</p>
        <p className="text-cream/60">Sign in to see your bookings.</p>
        <button onClick={() => openSignIn()} className="btn-primary rounded-md px-6 py-2.5">
          Sign in
        </button>
      </div>
    );
  }

  const upcoming = bookings.filter((b) => new Date(b.show.showDateTime).getTime() >= now);
  const past = bookings.filter((b) => new Date(b.show.showDateTime).getTime() < now);

  return (
    <div className="relative min-h-[80vh] px-4 pb-16 pt-28 sm:px-6 md:px-14 lg:px-24">
      <h1 className="font-display text-5xl md:text-7xl">Your tickets</h1>

      {loading || !clerkLoaded ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="skeleton h-44 rounded-lg" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center text-cream/60">
          <TicketIcon className="h-10 w-10 text-marquee" />
          <p className="text-lg">No bookings yet.</p>
          <Link to="/movies" className="btn-primary rounded-md px-6 py-2.5">
            Find a movie
          </Link>
        </div>
      ) : (
        <>
          {awaiting && (
            <p className="mt-4 flex items-center gap-2 text-sm text-marquee">
              <span className="h-2 w-2 animate-pulse rounded-full bg-marquee" /> Waiting for payment confirmation…
            </p>
          )}
          {upcoming.length > 0 && (
            <div className="mt-8 grid gap-8 xl:grid-cols-2">
              {upcoming.map((b) => (
                <TicketStub key={b._id} booking={b} remaining={holdEndsAt(b) - now} isPast={false} />
              ))}
            </div>
          )}
          {past.length > 0 && (
            <>
              <h2 className="mt-14 border-t border-line pt-5 font-display text-4xl text-cream/60">Past shows</h2>
              <div className="mt-5 grid gap-8 xl:grid-cols-2">
                {past.map((b) => (
                  <TicketStub key={b._id} booking={b} remaining={holdEndsAt(b) - now} isPast />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default MyBooking;
