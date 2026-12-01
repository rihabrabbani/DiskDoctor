import Link from 'next/link';
import { locations } from '@/data/locations';
import { OFFICE_MAPS, telHref } from '@/lib/site';
import Button from './Button';

export type Office = {
  slug: string;
  name: string;
  label: string;
  address: string;
  phone: string;
  hours: string;
  mapsUrl: string;
  office: 'columbia' | 'tysons';
};

// Hours as published in the LocalBusiness schema (src/lib/structuredData.ts) and the location pages.
const HOURS: Record<string, string> = {
  'columbia-md': 'Monday to Friday, 8:30 a.m. to 5:00 p.m.',
  'tysons-va': 'Walk-ins Monday to Friday, 9 a.m. to 5 p.m.',
};

/** The two head offices, from locations.ts. Both are head offices on the site. */
export function office(slug: 'columbia-md' | 'tysons-va'): Office {
  const l = locations.find((x) => x.slug === slug)!;
  return {
    slug,
    name: slug === 'columbia-md' ? 'Columbia, MD' : 'Tysons, VA',
    label: slug === 'columbia-md' ? 'Columbia office' : 'Tysons office',
    address: l.address,
    phone: l.officePhone || l.phone,
    hours: HOURS[slug],
    mapsUrl: OFFICE_MAPS[slug].url,
    office: OFFICE_MAPS[slug].office,
  };
}

/** One office: address, phone, hours, directions. NAP exactly as in locations.ts. */
export default function OfficeCard({ data, headingLevel = 3 }: { data: Office; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <div className="dd-office" data-track-position="location_card">
      <H>
        <Link href={`/${data.slug}`}>{data.label}</Link>
      </H>
      <dl>
        <div>
          <dt>Address</dt>
          <dd>{data.address}</dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>
            <a href={telHref(data.phone)}>{data.phone}</a>
          </dd>
        </div>
        <div>
          <dt>Hours</dt>
          <dd>{data.hours}</dd>
        </div>
      </dl>
      <div className="dd-actions">
        <Button href={data.mapsUrl} variant="outline" size="sm" icon="pin" data-office={data.office} target="_blank" rel="noopener">
          Directions
        </Button>
      </div>
    </div>
  );
}
