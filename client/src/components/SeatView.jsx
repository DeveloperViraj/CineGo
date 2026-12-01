import { EyeIcon } from 'lucide-react';
import { tmdbImage } from '../lib/api';
import { ROWS, parseSeat, seatVerdict } from '../lib/seats';

// "View from your seat": a little 3D render of the screen from the chosen seat,
// with the movie's own artwork on it. Closer rows see a bigger screen; side seats
// see it at an angle; rows in front of you show up as seat backs.
const SeatView = ({ seat, backdrop, title }) => {
  if (!seat) return null;
  const { row, col } = parseSeat(seat);
  const nearness = (ROWS.length - 1 - row) / (ROWS.length - 1); // 1 = front row
  const width = 46 + nearness * 46; // % of the frame
  const angle = (col - 5) * -5.5; // degrees
  const shift = (col - 5) * -3.2; // % sideways
  const lift = 14 - nearness * 8; // % from top
  const rowsInFront = Math.min(row, 4);

  return (
    <div className="w-full max-w-sm">
      <div className="flex items-center justify-between">
        <p className="kicker flex items-center gap-1.5 text-cream/75">
          <EyeIcon className="h-4 w-4" /> View from {seat}
        </p>
        <span className="font-mono text-[10px] uppercase text-cream/50">
          Row {ROWS[row]} of {ROWS[ROWS.length - 1]}
        </span>
      </div>

      <div className="relative mt-2 aspect-[16/10] overflow-hidden rounded-md border border-line bg-[radial-gradient(ellipse_at_top,#2b2824,#0b0a09_70%)] [perspective:700px]">
        {/* the screen */}
        <div
          className="absolute left-1/2 overflow-hidden rounded-sm shadow-[0_0_60px_rgba(242,236,226,0.18)] transition-all duration-500"
          style={{
            width: `${width}%`,
            aspectRatio: '2.39 / 1',
            top: `${lift}%`,
            transform: `translateX(calc(-50% + ${shift}%)) rotateY(${angle}deg)`,
          }}
        >
          {backdrop ? (
            <img src={tmdbImage(backdrop, 'w780')} alt={`${title} on screen`} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-cream/80" />
          )}
        </div>
        {/* light cone */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-cream/5 to-transparent" />
        {/* seat backs in front of you */}
        {Array.from({ length: rowsInFront }, (_, k) => (
          <div
            key={k}
            className="absolute inset-x-0 flex justify-center gap-[3%]"
            style={{ bottom: `${-8 + k * 9}%`, opacity: 1 - k * 0.18, transform: `scale(${1 - k * 0.12})` }}
          >
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} className="h-8 w-[11%] rounded-t-2xl bg-[#1f1d1a] ring-1 ring-black/60" />
            ))}
          </div>
        ))}
      </div>
      <p className="mt-2 text-sm text-cream/70">{seatVerdict(seat)}</p>
    </div>
  );
};

export default SeatView;
