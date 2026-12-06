import './home.css';
import Link from 'next/link';
import { locations } from '@/data/locations';
import { COLUMBIA_MAPS_URL, PHONE_TEL, TYSONS_MAPS_URL } from '@/lib/site';
import Section from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import PhotoFigure from '@/components/ui/PhotoFigure';
import Button, { ArrowLink } from '@/components/ui/Button';

const serviceAreas = locations.filter((location) => !location.isHeadOffice && !location.isTysonsOffice);

// Both offices as head offices, with the copy this section has always had. Photos: P16 (Columbia lab) and
// P24 (the Tysons office interior; the manifest had null for Tysons before P24 existed).
export default function HomeLocations() {
  return (
    <Section id="locations" grey trackPosition="location_card">
      <SectionHead title="Our locations" />

      <div className="dd-offices is-2">
        <div className="dd-office home-office">
          <PhotoFigure code="P16" sizes="(min-width: 860px) 45vw, 100vw" aspect="16 / 9" />
          <h3>Columbia, MD</h3>
          <p className="home-office-label">Head office and recovery lab</p>
          <address>
            10015 Old Columbia Rd, Suite B 215
            <br />
            Columbia, MD 21046
          </address>
          <p>Walk-in Mon–Fri, 8:30 a.m.–5:00 p.m.</p>
          <p>
            24/7 emergency line:{' '}
            <a href={PHONE_TEL} className="home-office-phone">
              (410) 937-7332
            </a>
          </p>
          <div className="dd-actions">
            <ArrowLink href="/columbia-md">About the lab</ArrowLink>
            <Button href={COLUMBIA_MAPS_URL} variant="outline" size="sm" icon="pin" data-office="columbia" target="_blank" rel="noopener noreferrer">
              Directions
            </Button>
          </div>
        </div>

        <div className="dd-office home-office">
          <PhotoFigure code="P24" sizes="(min-width: 860px) 45vw, 100vw" aspect="16 / 9" />
          <h3>Tysons, VA</h3>
          <p className="home-office-label">Office · walk-ins Mon–Fri 9–5</p>
          <address>
            8300 Boone Blvd, Suite 513
            <br />
            Tysons, VA 22182
          </address>
          <div className="dd-actions">
            <ArrowLink href="/tysons-va">About the office</ArrowLink>
            <Button href={TYSONS_MAPS_URL} variant="outline" size="sm" icon="pin" data-office="tysons" target="_blank" rel="noopener noreferrer">
              Directions
            </Button>
            <Button href="/contact" size="sm">
              Book a free evaluation
            </Button>
          </div>
        </div>
      </div>

      <div className="home-areas">
        <p>Serving Maryland, Virginia and Washington, DC</p>
        <ul>
          {serviceAreas.map((area) => (
            <li key={area.slug}>
              <Link href={`/${area.slug}`}>{area.fullName}</Link>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
