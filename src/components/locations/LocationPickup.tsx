import './locations.css';
import Link from 'next/link';
import Section from '@/components/ui/Section';
import Icon from '@/components/ui/Icon';
import { telHref } from '@/lib/site';

// Part B, B1.3: free pickup and return. Maryland and DC pages: Maryland, Northern Virginia and DC, the page's phone
// and the mail-in link. Virginia pages (isVirginia): Northern Virginia and DC only, (571) 202-8529.
export default function LocationPickup({ phone, va = false }: { phone: string; va?: boolean }) {
  return (
    <Section tight label="Free pickup and return">
      <p className="loc-pickup">
        <Icon name="truck" size={26} />
        {va ? (
          <span>
            <strong>Free pickup and return</strong> across Northern Virginia and DC. We collect your drive and bring it back
            free, whether or not you go ahead. <Link href="/free-pickup-and-return">Schedule a free pickup</Link> or call{' '}
            <a href="tel:+15712028529">(571) 202-8529</a>.
          </span>
        ) : (
          <span>
            <strong>Free pickup and return</strong> across Maryland, Northern Virginia and DC. We collect your drive and bring
            it back free, whether or not you go ahead. <Link href="/free-pickup-and-return">Schedule a free pickup</Link> or
            call <a href={telHref(phone)}>{phone}</a>. Prefer to post it?{' '}
            <Link href="/mail-in-data-recovery">Ship your drive to us free both ways</Link>.
          </span>
        )}
      </p>
    </Section>
  );
}
