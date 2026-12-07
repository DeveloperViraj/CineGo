import { useState } from 'react';
import { CopyIcon, MessageCircleIcon, UsersIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { CURRENCY } from '../lib/format';
import { copyText, splitAmount, squadMessage, whatsappUrl } from '../lib/squad';

// "Going with friends?": per-person split plus a one-tap invite with the seats.
const SquadSplit = ({ title, time, seats, price, link }) => {
  const [people, setPeople] = useState(seats.length);
  const total = price * seats.length;
  const shares = splitAmount(total, people);
  const each = shares[0];
  const text = squadMessage({ title, time, seats, price: each, url: link });

  const copy = async () => {
    if (await copyText(text)) toast.success('Invite copied');
    else toast.error('Could not copy');
  };

  return (
    <div className="rounded-lg border border-line bg-ink-2 p-5">
      <p className="flex items-center gap-2 font-display text-3xl">
        <UsersIcon className="h-5 w-5 text-marquee" /> Split the bill
      </p>
      <p className="mt-1 text-sm text-cream/60">Going with friends? Send them the plan, the seats and their share.</p>

      <div className="mt-4 flex items-center justify-between rounded-md border border-line px-3 py-2">
        <label className="text-sm text-cream/70" htmlFor="squad-people">
          Splitting between
        </label>
        <select
          id="squad-people"
          value={people}
          onChange={(e) => setPeople(Number(e.target.value))}
          className="rounded-sm bg-ink px-1.5 py-0.5 font-mono text-sm text-cream outline-none ring-1 ring-line focus:ring-marquee"
        >
          {Array.from({ length: 8 }, (_, i) => i + 2).map((n) => (
            <option key={n} value={n}>
              {n} people
            </option>
          ))}
        </select>
      </div>

      <p className="mt-4 flex items-baseline gap-2">
        <span className="text-3xl font-semibold tabular-nums">
          {CURRENCY}
          {each}
        </span>
        <span className="text-xs text-cream/55">
          each · {CURRENCY}
          {total} total
        </span>
      </p>

      <div className="mt-4 flex gap-2">
        <a
          href={whatsappUrl(text)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm"
        >
          <MessageCircleIcon className="h-4 w-4" /> Send on WhatsApp
        </a>
        <button onClick={copy} className="btn-ghost flex items-center gap-1.5 rounded-md px-3 py-2.5 text-sm" aria-label="Copy invite">
          <CopyIcon className="h-4 w-4" /> Copy
        </button>
      </div>
    </div>
  );
};

export default SquadSplit;
