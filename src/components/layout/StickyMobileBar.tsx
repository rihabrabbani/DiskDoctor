import Link from 'next/link';
import { sitePhone } from '@/lib/site';
import Icon from '@/components/ui/Icon';

// Phones and small tablets: call and "Get a free quote" always in reach (R1.5). Rendered by the Footer,
// so it is on every site page and never on the /lp pages (they have their own bar). The body keeps
// padding at the bottom below lg (app/layout.tsx) so the bar never covers content.
export default function StickyMobileBar({ virginia = false }: { virginia?: boolean }) {
  const phone = sitePhone(virginia);
  return (
    <div data-track-position="sticky_mobile" className="dd-sticky-bar">
      {/* Part B, B2: caption across both buttons. Never "Open 24/7": walk-in hours stay Mon–Fri. */}
      <p className="dd-sticky-bar-caption">Phones answered 24/7</p>
      <a href={phone.tel} className="dd-btn dd-btn-outline">
        <Icon name="phone" size={18} />
        Call {phone.display.replace('+1 ', '')}
      </a>
      <Link href="/contact" className="dd-btn dd-btn-primary">
        Get a free quote
      </Link>
    </div>
  );
}
