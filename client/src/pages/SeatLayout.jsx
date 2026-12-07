import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArmchairIcon, ArrowLeft, ArrowRight, ClockIcon, Loader2Icon, MinusIcon, PlusIcon } from 'lucide-react';
import { useClerk } from '@clerk/clerk-react';
import toast from 'react-hot-toast';
import { assets } from '../assets/assets';
import Loading from '../components/Loading';
import { useAppContext } from '../context/Appcontext';
import { CURRENCY, dayLabel, formatTime, parseDay } from '../lib/format';
import { ROWS, SEATS_PER_ROW, MAX_SEATS, bestSeats, fillLabel, parseSeat } from '../lib/seats';
import SeatView from '../components/SeatView';
import SquadSplit from '../components/SquadSplit';
import { seatLink } from '../lib/squad';
import { priceCalendar, isSaverSlot } from '../lib/prices';

const SeatLayout = () => {
  const { axios, authHeaders, user } = useAppContext();
  const { openSignIn } = useClerk();
  const { id, date } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const [show, setShow] = useState(null);
  const [error, setError] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [party, setParty] = useState(2);
  // Seats shared by a friend via an invite link (?seats=H5,H6), applied once seats load
  const squadSeats = useRef(
    (params.get('seats') || '')
      .split(',')
      .map((x) => x.trim().toUpperCase())
      .filter((x) => /^[A-L][1-9]$/.test(x))
      .slice(0, MAX_SEATS)
  );

  useEffect(() => {
    let cancelled = false;
    axios
      .get(`/api/show/getmovie/${id}`)
      .then(({ data }) => {
        if (!cancelled && data.success) setShow({ movie: data.movie, datetime: data.datetime || {} });
      })
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [id, axios]);

  const dates = useMemo(() => Object.keys(show?.datetime || {}).sort(), [show]);
  const slots = useMemo(() => show?.datetime?.[date] || [], [show, date]);
  const selectedTime = slots.find((s) => s.showId === params.get('show')) || null;
  const prices = useMemo(() => priceCalendar(show?.datetime || {}), [show]);

  // Pre-select the first showtime of the day so seats are visible immediately
  useEffect(() => {
    if (show && slots.length && !selectedTime) {
      setParams({ show: slots[0].showId }, { replace: true });
    }
  }, [show, slots, selectedTime, setParams]);

  const showId = selectedTime?.showId;

  const loadSeats = useCallback(async () => {
    if (!showId) return;
    try {
      const { data } = await axios.get(`/api/booking/seats/${showId}`);
      if (data.success) {
        const taken = data.occupiedSeats || [];
        setOccupiedSeats(taken);
        if (squadSeats.current.length) {
          const free = squadSeats.current.filter((s) => !taken.includes(s));
          squadSeats.current = [];
          if (free.length) {
            setSelectedSeats(free);
            toast.success(`Your friend picked ${free.join(', ')}`, { id: 'squad' });
            return;
          }
        }
        // Drop anything someone else just booked
        setSelectedSeats((prev) => prev.filter((s) => !taken.includes(s)));
      }
    } catch {
      /* keep the last known state */
    }
  }, [showId, axios]);

  // Load seats for the chosen show and keep them fresh while the page is open
  useEffect(() => {
    if (!showId) return;
    setSelectedSeats([]);
    setOccupiedSeats([]);
    loadSeats();
    const t = setInterval(() => document.visibilityState === 'visible' && loadSeats(), 15000);
    return () => clearInterval(t);
  }, [showId, loadSeats]);

  const handleSeatClick = (seatId) => {
    if (!selectedTime) return toast('Please select a showtime first');
    if (occupiedSeats.includes(seatId)) return toast.error('That seat is already booked');
    if (!selectedSeats.includes(seatId) && selectedSeats.length >= MAX_SEATS) {
      return toast(`You can select up to ${MAX_SEATS} seats`);
    }
    setSelectedSeats((prev) => (prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]));
  };

  // One tap: the best block of seats together, nearest the sweet spot
  const pickBest = () => {
    if (!selectedTime) return toast('Please select a showtime first');
    const seats = bestSeats(occupiedSeats, party);
    if (!seats.length) return toast.error('No seats left for this show');
    setSelectedSeats(seats);
    toast.success(`Picked ${seats.join(', ')} for you`, { id: 'best' });
  };

  const createBooking = async () => {
    if (!user) {
      toast('Please sign in to book');
      return openSignIn({ forceRedirectUrl: window.location.href });
    }
    if (!selectedTime || !selectedSeats.length) return toast.error('Please select a showtime and seats');
    setSubmitting(true);
    try {
      const { data } = await axios.post(
        '/api/booking/create',
        { showId: selectedTime.showId, selectedSeats },
        { headers: await authHeaders() }
      );
      if (data.success && data.url) {
        window.location.href = data.url;
        return; // keep the button in its loading state while Stripe opens
      }
      toast.error(data.message || 'Could not start payment');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not start payment. Please try again.');
      if (err?.response?.status === 409) loadSeats();
    }
    setSubmitting(false);
  };

  if (error) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 pt-24 text-center">
        <p className="font-display text-4xl">Could not load this show</p>
        <Link to={`/movies/${id}`} className="btn-primary rounded-md px-5 py-2 text-sm">
          Back to movie
        </Link>
      </div>
    );
  }
  if (!show) return <Loading />;

  const price = selectedTime?.price || 0;
  const total = price * selectedSeats.length;

  const seat = (row, n) => {
    const seatId = `${row}${n}`;
    const isSelected = selectedSeats.includes(seatId);
    const isOccupied = occupiedSeats.includes(seatId);
    return (
      <button
        key={seatId}
        onClick={() => handleSeatClick(seatId)}
        disabled={isOccupied}
        title={isOccupied ? `${seatId} (booked)` : seatId}
        aria-label={`Seat ${seatId}${isOccupied ? ', booked' : isSelected ? ', selected' : ''}`}
        aria-pressed={isSelected}
        className={`flex aspect-square w-7 items-center justify-center rounded-t-md rounded-b-sm font-mono text-[10px] font-medium transition sm:w-8 md:w-9 md:text-xs ${
          isOccupied
            ? 'cursor-not-allowed bg-cream/[0.07] text-transparent'
            : isSelected
              ? 'bg-marquee text-ink'
              : 'border border-cream/25 text-cream/60 hover:border-cream/70 hover:text-cream'
        }`}
      >
        {n}
      </button>
    );
  };

  return (
    <div className="relative px-4 pb-36 pt-28 md:px-12 lg:px-20">

      <div className="flex items-start gap-4">
        <button
          onClick={() => navigate(`/movies/${id}`)}
          className="mt-1 rounded-full border border-line p-2 transition hover:border-cream/50"
          aria-label="Back to movie"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="font-display text-5xl md:text-7xl">{show.movie.originalTitle}</h1>
          <p className="mt-1 text-sm text-cream/55">
            {(show.movie.genres || []).slice(0, 3).join(' / ')}
          </p>
        </div>
      </div>

      {/* Date strip */}
      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
        {dates.map((d) => {
          const day = parseDay(d);
          const active = d === date;
          return (
            <button
              key={d}
              onClick={() => navigate(`/movies/${id}/${d}`, { replace: true })}
              className={`flex h-[72px] w-14 shrink-0 flex-col items-center justify-center rounded-md border text-center transition ${
                active ? 'border-marquee bg-marquee text-ink' : 'border-line hover:border-cream/50'
              }`}
            >
              <span className="font-mono text-[10px] font-medium uppercase opacity-70">{dayLabel(day) === 'Tomorrow' ? 'Tmrw' : dayLabel(day)}</span>
              <span className="font-display text-2xl leading-none">{day.getDate()}</span>
              {prices.minByDate[d] != null && (
                <span className={`mt-0.5 font-mono text-[9px] ${active ? 'text-ink/70' : prices.cheapestDates.has(d) ? 'text-mint' : 'text-cream/45'}`}>
                  {CURRENCY}
                  {prices.minByDate[d]}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Showtimes */}
      <div className="mt-5 flex flex-wrap gap-2">
        {slots.length === 0 ? (
          <p className="text-cream/60">
            No shows left on this date.{' '}
            {dates[0] && (
              <button className="text-marquee underline underline-offset-2" onClick={() => navigate(`/movies/${id}/${dates[0]}`, { replace: true })}>
                See the next available date
              </button>
            )}
          </p>
        ) : (
          slots.map((item) => (
            <button
              key={item.showId}
              onClick={() => setParams({ show: item.showId }, { replace: true })}
              className={`flex items-center gap-2 rounded-md border px-4 py-2 font-mono text-sm transition ${
                selectedTime?.showId === item.showId
                  ? 'border-marquee bg-marquee text-ink'
                  : 'border-line hover:border-cream/50'
              }`}
            >
              <ClockIcon className="h-4 w-4 opacity-60" />
              {formatTime(item.time)}
              {item.price ? <span className="text-xs opacity-75">{CURRENCY}{item.price}</span> : null}
              {isSaverSlot(item, slots) && (
                <span
                  className={`font-sans text-[10px] font-semibold uppercase tracking-wide ${
                    selectedTime?.showId === item.showId ? 'text-ink/70' : 'text-mint'
                  }`}
                >
                  Saver
                </span>
              )}
              {fillLabel(item.booked, item.capacity) && (
                <span
                  className={`font-sans text-[10px] font-semibold uppercase tracking-wide ${
                    selectedTime?.showId === item.showId ? 'text-ink/70' : fillLabel(item.booked, item.capacity).tone
                  }`}
                >
                  {fillLabel(item.booked, item.capacity).text}
                </span>
              )}
            </button>
          ))
        )}
      </div>

      {/* Seat map + smart tools */}
      {selectedTime && (
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex flex-col items-center">
            <img src={assets.screenImage} alt="" className="w-full max-w-xl" />
            <p className="kicker mb-8">Screen</p>

            <div className="no-scrollbar w-full overflow-x-auto">
              <div className="mx-auto flex w-max flex-col gap-2">
                {ROWS.map((row, i) => (
                  <div key={row} className={`flex items-center gap-1.5 sm:gap-2 ${i === 2 || i === 7 ? 'mt-4' : ''}`}>
                    <span className="w-5 text-center font-mono text-xs text-cream/35">{row}</span>
                    {Array.from({ length: 4 }, (_, k) => seat(row, k + 1))}
                    <span className="w-4 sm:w-6" />
                    {Array.from({ length: SEATS_PER_ROW - 4 }, (_, k) => seat(row, k + 5))}
                    <span className="w-5 text-center font-mono text-xs text-cream/35">{row}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-6 text-xs text-cream/60">
              <span className="flex items-center gap-2"><span className="h-4 w-4 rounded-sm border border-cream/25" /> Available</span>
              <span className="flex items-center gap-2"><span className="h-4 w-4 rounded-sm bg-marquee" /> Selected</span>
              <span className="flex items-center gap-2"><span className="h-4 w-4 rounded-sm bg-cream/[0.07]" /> Booked</span>
            </div>
          </div>

          <aside className="flex flex-col gap-6 lg:sticky lg:top-28">
            {/* Best seats for me */}
            <div className="rounded-lg border border-line bg-ink-2 p-5">
              <p className="flex items-center gap-2 font-display text-3xl">
                <ArmchairIcon className="h-5 w-5 text-marquee" /> Best seats
              </p>
              <p className="mt-1 text-sm text-cream/60">Seats together, as close to the middle of the hall as we can get.</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex items-center rounded-md border border-line">
                  <button
                    onClick={() => setParty((p) => Math.max(1, p - 1))}
                    className="px-2.5 py-2 text-cream/70 hover:text-cream"
                    aria-label="Fewer people"
                  >
                    <MinusIcon className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center font-mono" aria-live="polite">{party}</span>
                  <button
                    onClick={() => setParty((p) => Math.min(MAX_SEATS, p + 1))}
                    className="px-2.5 py-2 text-cream/70 hover:text-cream"
                    aria-label="More people"
                  >
                    <PlusIcon className="h-4 w-4" />
                  </button>
                </div>
                <button
                  onClick={pickBest}
                  className="btn-primary flex-1 rounded-md px-4 py-2 text-sm"
                >
                  Pick for me
                </button>
              </div>
            </div>

            {/* Split the bill */}
            {selectedSeats.length >= 2 && (
              <SquadSplit
                key={selectedSeats.length}
                title={show.movie.originalTitle}
                time={selectedTime.time}
                seats={selectedSeats}
                price={selectedTime.price || 0}
                link={seatLink({ movieId: id, date, showId: selectedTime.showId, seats: selectedSeats })}
              />
            )}

            {/* View from your seat */}
            {selectedSeats.length > 0 ? (
              <SeatView
                seat={[...selectedSeats].sort((x, y) => parseSeat(x).col - parseSeat(y).col)[Math.floor(selectedSeats.length / 2)]}
                backdrop={show.movie.backdrop}
                title={show.movie.originalTitle}
              />
            ) : (
              <p className="rounded-lg border border-dashed border-line p-5 text-sm text-cream/55">
                Pick a seat to preview how the screen looks from it.
              </p>
            )}
          </aside>
        </div>
      )}

      {/* Checkout bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/95 px-4 py-4 backdrop-blur md:px-12 lg:px-20">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="min-w-0 text-sm">
            {selectedSeats.length ? (
              <>
                <p className="truncate text-cream/70">
                  {selectedSeats.length} seat{selectedSeats.length > 1 ? 's' : ''}: <b className="font-mono font-medium text-cream">{selectedSeats.join(', ')}</b>
                </p>
                <p className="flex flex-wrap items-baseline gap-x-2 text-2xl font-semibold tabular-nums">
                  {CURRENCY}{total}
                  <span className="text-xs font-normal text-cream/55">{CURRENCY}{price} × {selectedSeats.length}, no booking fee</span>
                </p>
              </>
            ) : (
              <p className="text-cream/60">
                {selectedTime ? `Select up to ${MAX_SEATS} seats` : 'Choose a showtime'}
                <span className="ml-2 text-cream/40 max-sm:hidden">· No booking fee</span>
              </p>
            )}
          </div>
          <button
            onClick={createBooking}
            disabled={!selectedSeats.length || submitting}
            className="btn-primary flex shrink-0 items-center gap-2 rounded-md px-6 py-3 disabled:cursor-not-allowed disabled:opacity-40 max-md:px-5 max-md:text-sm"
          >
            {submitting ? <Loader2Icon className="h-5 w-5 animate-spin" /> : null}
            {submitting ? 'Opening payment…' : 'Proceed to pay'}
            {!submitting && <ArrowRight className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeatLayout;
