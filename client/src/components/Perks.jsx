// The CineGo promise: what makes booking here different (no fee games).
const PROMISES = [
  { title: 'No booking fee', text: 'No "convenience" or "internet handling" charges. Not now, not later.' },
  { title: 'One price', text: 'The seat price is the total you pay. Nothing gets added at checkout.' },
  { title: 'Seats held for you', text: 'The seats you pick are held for you while you pay.' },
  { title: 'Tickets on email', text: 'Your e-ticket is in your inbox as soon as you pay.' },
];

const Perks = () => (
  <section className="px-6 py-14 md:px-14 lg:px-24">
    <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
      <div>
        <p className="kicker">The CineGo promise</p>
        <p className="mt-3 font-display text-6xl uppercase leading-[0.88] md:text-8xl">
          <span className="text-marquee">{'₹'}0</span> booking fee.
          <br />
          Ever.
        </p>
      </div>
      <ol className="grid gap-x-10 sm:grid-cols-2">
        {PROMISES.map((p, i) => (
          <li key={p.title} className="border-t border-line py-5 first:border-t-0 sm:[&:nth-child(2)]:border-t-0">
            <span className="font-mono text-xs text-cream/40">{String(i + 1).padStart(2, '0')}</span>
            <p className="mt-1 text-lg font-semibold">{p.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-cream/60">{p.text}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default Perks;
