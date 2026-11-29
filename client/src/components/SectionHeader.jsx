import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

// Section heading, printed-programme style: a hairline rule, a condensed title,
// an optional note (e.g. "12 films") and an optional link / actions.
const SectionHeader = ({ title, note, to, linkLabel = 'View all', children }) => (
  <div className="flex items-end justify-between gap-4 border-t border-line pt-5">
    <div className="flex min-w-0 items-baseline gap-4">
      <h2 className="font-display text-4xl uppercase md:text-6xl">{title}</h2>
      {note && <span className="whitespace-nowrap font-mono text-xs text-cream/50 max-sm:hidden">{note}</span>}
    </div>
    <div className="flex items-center gap-2">
      {children}
      {to && (
        <Link
          to={to}
          className="group flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-cream/70 transition hover:text-marquee"
        >
          {linkLabel}
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  </div>
);

export default SectionHeader;
