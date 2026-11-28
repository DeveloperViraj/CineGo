import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

// Section heading: typewriter eyebrow + big display title + optional link/actions.
const SectionHeader = ({ eyebrow, title, to, linkLabel = 'View all', children }) => (
  <div className="flex items-end justify-between gap-4">
    <div>
      {eyebrow && (
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-pop">✦ {eyebrow}</p>
      )}
      <h2 className="mt-1 font-display text-3xl font-extrabold tracking-[-0.02em] md:text-5xl">{title}</h2>
    </div>
    <div className="flex items-center gap-2">
      {children}
      {to && (
        <Link
          to={to}
          className="group flex items-center gap-1.5 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-wider text-cream/80 hover:text-marquee"
        >
          {linkLabel}
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  </div>
);

export default SectionHeader;
