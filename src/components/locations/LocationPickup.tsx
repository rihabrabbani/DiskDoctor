import './locations.css';
import Link from 'next/link';
import Section from '@/components/ui/Section';
import Icon from '@/components/ui/Icon';
import { telHref } from '@/lib/site';

export default function LocationPickup({ phone }: { phone: string }) {
  return (
    <Section tight label="Shipping and pickup">
      <p className="loc-pickup">
        <Icon name="box" size={26} />
        <span>
          <Link href="/mail-in-data-recovery">Ship your drive to us free both ways</Link>. Pickup is also available; call{' '}
          <a href={telHref(phone)}>{phone}</a> or <Link href="/contact">use the form</Link> for details.
        </span>
      </p>
    </Section>
  );
}
