import './locations.css';
import Link from 'next/link';
import { LocationData } from '@/data/locations';
import { allServices } from '@/data/allServices';
import { getCoreServicePage } from '@/data/corePages';
import Section from '@/components/ui/Section';
import { telHref } from '@/lib/site';

interface LocationServicesProps {
  location: LocationData;
  serviceIds?: string[];
}

export default function LocationServices({ location, serviceIds }: LocationServicesProps) {
  // Core pages (hard drive, SSD, RAID…) use their list copy; the rest come from allServices.
  const lookup = (id: string) => {
    const core = getCoreServicePage(id);
    if (core) return { id: core.id, title: core.listTitle, description: core.listDescription };
    return allServices.find((s) => s.id === id);
  };
  const selected = (serviceIds || ['raid-recovery', 'ssd-recovery', 'windows-recovery', 'file-recovery'])
    .map(lookup)
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const phone = location.officePhone ?? location.phone;

  return (
    <Section grey>
      <h2 className="dd-h2 loc-section-title">Recovery services for {location.city}</h2>
      <div className="dd-grid is-2">
        {selected.map((service) => (
          <Link key={service.id} href={`/services/${service.id}`} className="dd-cell is-link">
            <h3>{service.title}</h3>
            <p>{service.description}</p>
            <span className="dd-link">
              <span aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </div>
      {/* R2.6: Maryland location pages link the Maryland hub (never Virginia pages). */}
      {location.state === 'Maryland' && (
        <p className="loc-after">
          More Maryland areas: <Link href="/data-recovery-maryland">Data recovery across Maryland</Link>
        </p>
      )}
      <p className="loc-after">
        <a href={telHref(phone)}>Call {phone}</a> or <Link href="/contact">request a free evaluation</Link>.
      </p>
    </Section>
  );
}
