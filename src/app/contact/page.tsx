import Link from 'next/link';
import type { Metadata } from 'next';
import PageShell from '@/components/ui/PageShell';
import { Container } from '@/components/ui/Section';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import OfficeCard, { office } from '@/components/ui/OfficeCard';
import { RatingLine } from '@/components/ui/Review';
import SiteLeadForm from '@/components/forms/SiteLeadForm';
import { EMAIL, PHONE_DISPLAY, PHONE_TEL, SITE_URL } from '@/lib/site';

// Both offices with Directions links. Tysons uses its own office line, per the client's spec.
const officeCards = [
  { ...office('columbia-md'), label: 'Columbia, MD lab', hours: 'Walk-in Mon–Fri, 8:30 a.m.–5:00 p.m.', phone: '(410) 937-7332' },
  { ...office('tysons-va'), label: 'Tysons, VA office', hours: 'Walk-in Mon–Fri, 9 a.m.–5 p.m.' },
];

export const metadata: Metadata = {
  title: 'Free Data Recovery Evaluation',
  description:
    'Request a free data recovery evaluation in Columbia MD. No data, no charge. Confidential handling. Call (410) 937-7332 for emergencies.',
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function ContactPage() {
  return (
    <PageShell>
      <section className="dd-hero is-grey">
        <Container>
          <Breadcrumbs items={[{ name: 'Contact', href: '/contact' }]} />
          <div className="dd-split is-wide-right">
            <div data-track-position="form_intro" className="dd-sticky">
              <h1 className="dd-h1">Free data recovery evaluation</h1>
              <p className="dd-lead mt-6">
                Tell us what failed and we&apos;ll give you a free evaluation and a fixed quote before any paid work. Can&apos;t
                bring it in? We offer <Link href="/free-pickup-and-return">free pickup and return</Link> across Maryland, Northern
                Virginia and DC. No data, no charge. We reply within one business day; for emergencies call our 24/7 line, <a href={PHONE_TEL}>(410) 937-7332</a>.
              </p>
              <dl className="dd-facts mt-8">
                <div>
                  <dt>Success Rate</dt>
                  <dd>95%</dd>
                </div>
                <div>
                  <dt>In Business Since</dt>
                  <dd>1991</dd>
                </div>
                <div>
                  <dt>Emergency Assistance</dt>
                  <dd>24/7</dd>
                </div>
              </dl>
              <div className="mt-6">
                <RatingLine />
              </div>
            </div>
            <SiteLeadForm />
          </div>
        </Container>
      </section>

      <section className="dd-section is-flush">
        <Container>
          <div className="dd-offices is-2">
            {officeCards.map((card) => (
              <OfficeCard key={card.office} data={card} headingLevel={2} />
            ))}
          </div>
        </Container>
      </section>

      <section className="dd-section">
        <Container>
          <div className="dd-prose">
              <p>
              Stop using the failed drive, SSD, or RAID. Power it down and tell us what happened.
              A DiskDoctor specialist at the Columbia, MD lab reviews the case, explains options, and
              gives a fixed quote before any paid work. If we cannot recover the data you need, you do
              not pay a recovery fee — no data, no charge.
            </p>
            <p>
              Typical logical recoveries finish in 24–48 hours. Physical jobs (clicking drives, RAID
              with multiple dead members, water-damaged drives) usually take 3–7 days, with emergency
              options when the files are time-critical. Drop off at 10015 Old Columbia Rd Suite B 215
              or ship in. The Tysons office at 8300 Boone Blvd Suite 513 takes walk-ins Monday to Friday, 9 to 5.
            </p>
            <p>
              After you submit this form we confirm receipt, ask for device type and symptoms, and
              schedule intake. Media is handled under chain-of-custody. We do not browse your files
              beyond what is required to verify recovery. For urgent cases call{' '}
              <a href={PHONE_TEL}>
                {PHONE_DISPLAY}
              </a>
              , or email{' '}
              <a href={`mailto:${EMAIL}`}>
                {EMAIL}
              </a>
              .
            </p>
            <p>
              What to include in the form: device type (hard drive, SSD, RAID, NAS), what failed
              (click, not detected, water, RAID rebuild), operating system, and the folders that
              matter. Power the device down before you drive or ship. Do not run CHKDSK, Disk Utility
              First Aid, or a vendor RAID repair while you wait for a reply.
            </p>
            <p>
              Confidentiality: recovered files are returned on new media you receive. We do not keep
              extra copies longer than needed to confirm delivery unless you ask us to retain them.
              Legal, medical, and contractor jobs can request written chain-of-custody. Evaluation
              stays free either way. No data, no charge on the recovery fee if we cannot retrieve
              what you specified.
            </p>
            <p>
              Drop off at the Columbia lab weekdays 8:30 a.m.–5:00 p.m., schedule Tysons if that is
              closer, or ship in a rigid padded box. If the form does not load, call the number
              above. A specialist replies with next steps. You are not buying a repair until you
              accept a quote.
            </p>
          </div>
        </Container>
      </section>
    </PageShell>
  );
}
