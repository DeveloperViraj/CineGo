import { ArmchairIcon, BadgeIndianRupeeIcon, MailCheckIcon, ReceiptTextIcon } from 'lucide-react';
import SectionHeader from './SectionHeader';

// The CineGo promise — what makes booking here different (no fee games).
const PROMISES = [
  { icon: BadgeIndianRupeeIcon, title: '₹0 booking fee', text: 'No "convenience" or "internet handling" charges. Ever.', bg: 'bg-mint', r: '-2deg' },
  { icon: ReceiptTextIcon, title: 'Price you see = price you pay', text: 'The seat price is the total. No surprises at checkout.', bg: 'bg-marquee', r: '1.5deg' },
  { icon: ArmchairIcon, title: 'Your seats, locked', text: 'Seats are held just for you while you pay.', bg: 'bg-pop', r: '-1deg' },
  { icon: MailCheckIcon, title: 'Instant e-tickets', text: 'Confirmation lands in your inbox right away.', bg: 'bg-sky', r: '2deg' },
];

const Perks = () => (
  <section className="px-6 py-14 md:px-14 lg:px-24">
    <SectionHeader eyebrow="No fine print" title="The CineGo promise" />
    <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {PROMISES.map((p) => {
        const Icon = p.icon;
        return (
          <div
            key={p.title}
            style={{ '--r': p.r, transform: `rotate(${p.r})` }}
            className={`hover-wobble rounded-2xl border-2 border-ink p-5 text-ink shadow-[5px_5px_0_0_#fff4de] ${p.bg}`}
          >
            <Icon className="h-7 w-7" />
            <p className="mt-3 font-display text-xl font-extrabold leading-tight tracking-tight">{p.title}</p>
            <p className="mt-1.5 text-sm font-medium text-ink/75">{p.text}</p>
          </div>
        );
      })}
    </div>
  </section>
);

export default Perks;
