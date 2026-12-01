import { Metadata } from 'next';
import Link from 'next/link';
import '@/components/locations/locations.css';
import { locations } from '@/data/locations';
import { locationCopy } from '@/data/locationCopy';
import SiteLeadForm from '@/components/forms/SiteLeadForm';
import PageShell from '@/components/ui/PageShell';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import Button from '@/components/ui/Button';
import PhotoFigure from '@/components/ui/PhotoFigure';
import { OFFICE_MAPS, PHONE_DISPLAY, PHONE_TEL, SITE_URL, telHref } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Data Recovery Locations | MD VA DC',
  description:
    'Our Columbia, MD lab and Tysons, VA office, plus service areas across Maryland, Virginia and Washington DC. Free evaluation. Call (410) 937-7332.',
  alternates: { canonical: `${SITE_URL}/locations` },
};

export default function LocationsPage() {
  const labs = locations.filter((loc) => locationCopy[loc.slug]?.kind === 'lab');
  const areas = locations.filter((loc) => locationCopy[loc.slug]?.kind === 'service-area');

  return (
    <PageShell>
      <PageHero
        crumbs={[{ name: 'Locations', href: '/locations' }]}
        title="Locations and service areas"
        intro="Our lab is in Columbia, Maryland, and our Tysons, Virginia office takes walk-ins Monday to Friday, 9 to 5. Other cities on this site are service areas — not extra storefronts."
        aside={<PhotoFigure code="P16" sizes="(min-width: 960px) 44vw, 100vw" aspect="4 / 3" priority />}
      />

      <Section>
        <h2 className="dd-h2 loc-section-title">Lab and office</h2>
        <div data-track-position="location_card" className="dd-offices is-2">
          {labs.map((location) => {
            const maps = OFFICE_MAPS[location.slug];
            const phone = location.officePhone ?? location.phone;
            return (
              <div key={location.slug} className="dd-office">
                <h3>
                  <Link href={`/${location.slug}`}>
                    {location.fullName}
                    {location.isHeadOffice ? ' — Head office' : ''}
                    {location.isTysonsOffice ? ' — Office' : ''}
                  </Link>
                </h3>
                <dl>
                  <div>
                    <dt>Address</dt>
                    <dd>{location.address}</dd>
                  </div>
                  <div>
                    <dt>Phone</dt>
                    <dd>
                      <a href={telHref(phone)}>{phone}</a>
                    </dd>
                  </div>
                </dl>
                <p className="dd-muted">{locationCopy[location.slug]?.directAnswer}</p>
                <div className="dd-actions">
                  <Link href={`/${location.slug}`} className="dd-link">
                    About this location
                    <span aria-hidden="true">→</span>
                  </Link>
                  {maps && (
                    <Button
                      href={maps.url}
                      data-office={maps.office}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="outline"
                      size="sm"
                      icon="pin"
                    >
                      Directions
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      <Section grey>
        <div className="dd-section-head">
          <h2 className="dd-h2">Service areas</h2>
          <p className="dd-lead mt-5">
            These pages describe how to get a failed drive from that city to the Columbia lab. They are not separate offices.
          </p>
        </div>
        <ul className="dd-list loc-areas">
          {areas.map((location) => (
            <li key={location.slug}>
              <Link href={`/${location.slug}`} className="dd-list-link">
                <div>
                  <h3>{location.fullName}</h3>
                  <p>{locationCopy[location.slug]?.heroDescription}</p>
                </div>
                {/* R1-D6: a shared page, so the main line, even for the Virginia areas. */}
                <span className="loc-area-phone">{PHONE_DISPLAY.replace('+1 ', '')}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <div className="dd-split loc-locations-form">
          <div>
            <h2 className="dd-h2">Free evaluation</h2>
            <div className="dd-actions mt-8" data-track-position="cta_band">
              <Button href={PHONE_TEL} variant="ink" size="lg" icon="phone">
                Call {PHONE_DISPLAY}
              </Button>
            </div>
          </div>
          <div data-track-position="form_intro" className="loc-contact-form">
            <SiteLeadForm />
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
