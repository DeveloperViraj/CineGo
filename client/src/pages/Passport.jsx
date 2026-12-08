import { useEffect, useState } from 'react';
import { useClerk } from '@clerk/clerk-react';
import { StampIcon } from 'lucide-react';
import PassportView from '../components/PassportView';
import { useAppContext } from '../context/Appcontext';

const Passport = () => {
  const { axios, authHeaders, user } = useAppContext();
  const { openSignIn, loaded } = useClerk();
  const [bookings, setBookings] = useState(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const { data } = await axios.get('/api/user/userbookings', { headers: await authHeaders() });
        if (!cancelled) setBookings(data.success ? data.bookings || [] : []);
      } catch {
        if (!cancelled) setBookings([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, axios, authHeaders]);

  if (loaded && !user) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 pt-24 text-center">
        <StampIcon className="h-10 w-10 text-marquee" />
        <p className="font-display text-5xl">Film passport</p>
        <p className="max-w-sm text-cream/65">Collect a stamp for every genre you see, and badges along the way.</p>
        <button onClick={() => openSignIn()} className="btn-primary rounded-md px-6 py-3">
          Sign in to open it
        </button>
      </div>
    );
  }

  return (
    <div className="px-4 pb-16 pt-28 sm:px-6 md:px-14 lg:px-24">
      <div className="mx-auto mb-8 max-w-5xl">
        <h1 className="font-display text-5xl md:text-7xl">Film passport</h1>
      </div>
      {bookings === null ? (
        <div className="skeleton mx-auto h-72 max-w-5xl rounded-lg" />
      ) : (
        <PassportView bookings={bookings} name={user?.firstName || user?.fullName} />
      )}
    </div>
  );
};

export default Passport;
