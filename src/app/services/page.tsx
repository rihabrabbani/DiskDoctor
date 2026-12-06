import type { Metadata } from 'next';
import Link from 'next/link';
import PageShell from '@/components/ui/PageShell';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import Button, { ArrowLink } from '@/components/ui/Button';
import PhotoFigure from '@/components/ui/PhotoFigure';
import { allServices } from '@/data/allServices';
import { coreServicePages } from '@/data/corePages';
import { GONE_SERVICE_IDS } from '@/lib/gone';
import { topicPagesOfType } from '@/lib/content';
import { PHONE_TEL, SITE_URL } from '@/lib/site';
import '@/components/services/services.css';

export const metadata: Metadata = {
  title: 'Data Recovery Services',
  description:
    'Every DiskDoctor data recovery service: hard drives, SSDs, RAID, NAS, servers, Windows, Mac, Linux, photos, email and more. Free evaluation. No data, no charge.',
  alternates: {
    canonical: `${SITE_URL}/services`,
  },
};

// Ids that are not live yet are skipped, so new service pages appear here once they exist in allServices.
const groups: { title: string; ids: string[] }[] = [
  {
    title: 'Drives, RAID and servers',
    ids: [
      'hard-drive-recovery',
      'hard-drive-repair',
      'external-hard-drive-recovery',
      'external-hard-drive-repair',
      'ssd-recovery',
      'raid-recovery',
      'nas-recovery',
      'server-recovery',
      'virtual-recovery',
      'remote-recovery',
    ],
  },
  {
    title: 'Computers and operating systems',
    ids: ['windows-recovery', 'mac-recovery', 'laptop-data-recovery', 'linux-recovery', 'unix-recovery'],
  },
  {
    title: 'Files',
    ids: ['file-recovery'],
  },
  {
    title: 'Email, security and backup',
    ids: ['email-recovery', 'email-security', 'data-security', 'data-backup'],
  },
  {
    title: 'Cloning and duplication',
    ids: ['data-cloning', 'data-duplication'],
  },
];

// Core pages (hard drive, SSD, RAID, NAS, server) use their own list copy; the rest come from allServices.
// R2.2: service pages from content/service (new pages, and upgrades such as mac-recovery) use the file's H1 and
// meta description.
const serviceFiles = topicPagesOfType('service').map((page) => ({
  id: page.url.split('/').pop()!,
  title: page.h1,
  description: page.description,
}));
const directory = [
  ...coreServicePages.map((page) => ({ id: page.id, title: page.listTitle, description: page.listDescription })),
  ...serviceFiles,
  ...allServices
    .filter((service) => !coreServicePages.some((page) => page.id === service.id) && !serviceFiles.some((s) => s.id === service.id))
    .map((service) => ({ id: service.id, title: service.title, description: service.description })),
];

// Removed pages (phone and memory-card work) are never listed.
const hidden = new Set(GONE_SERVICE_IDS);
const grouped = new Set([...groups.flatMap((group) => group.ids), ...hidden]);
const ungrouped = directory.filter((service) => !grouped.has(service.id));

const sections = [
  ...groups.map((group) => ({
    title: group.title,
    services: group.ids
      .map((id) => directory.find((service) => service.id === id))
      .filter((service) => service !== undefined),
  })),
  ...(ungrouped.length > 0 ? [{ title: 'More services', services: ungrouped }] : []),
].filter((section) => section.services.length > 0);

// R2.6: "Common problems" (all problem pages, grouped by their service), then "Guides" and "Brands".
const SERVICE_ORDER = ['hard-drive-recovery', 'raid-recovery', 'nas-recovery', 'virtual-recovery', 'mac-recovery'];
const byService = (url: string) => {
  const i = SERVICE_ORDER.indexOf(url.split('/')[2]);
  return i === -1 ? SERVICE_ORDER.length : i;
};
const topicRows = [
  {
    title: 'Common problems',
    pages: topicPagesOfType('problem')
      .sort((a, b) => byService(a.url) - byService(b.url))
      .map((p) => ({ url: p.url, label: p.h1 })),
  },
  { title: 'Guides', pages: topicPagesOfType('guide').map((p) => ({ url: p.url, label: p.h1 })) },
  { title: 'Brands', pages: topicPagesOfType('brand').map((p) => ({ url: p.url, label: p.h1 })) },
];

// Guardrail 4: /services/hard-drive-recovery is linked prominently from this page's body (the first,
// full-width entry, plus the link under the intro), and every service page is listed.
const FEATURED = 'hard-drive-recovery';
const featured = directory.find((service) => service.id === FEATURED);

export default function ServicesIndexPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={[{ name: 'Services', href: '/services' }]}
        title="Data recovery services"
        intro={
          <p className="dd-lead">
            Every job is handled in our ISO 9001 certified Columbia, MD lab. Free evaluation, a fixed quote before any
            paid work, and no data, no charge. Emergencies: call our 24/7 line, <a href={PHONE_TEL}>(410) 937-7332</a>.
          </p>
        }
        actions={
          <>
            <Button href="/contact" size="lg">
              Book a free evaluation
            </Button>
            <Button href={PHONE_TEL} variant="outline" size="lg" icon="phone">
              (410) 937-7332
            </Button>
          </>
        }
        note={featured ? <ArrowLink href={`/services/${featured.id}`}>{featured.title}</ArrowLink> : undefined}
        aside={<PhotoFigure code="P16" sizes="(min-width: 960px) 45vw, 100vw" aspect="4 / 3" priority />}
      />

      <Section>
        <div className="dd-hub-groups">
          {sections.map((section) => (
            <section key={section.title} className="dd-hub-group">
              <h2>{section.title}</h2>
              <ul className="dd-grid is-2 dd-hub-grid">
                {section.services.map((service) => (
                  <li key={service.id} className={service.id === FEATURED ? 'is-feature' : undefined}>
                    <Link href={`/services/${service.id}`} className="dd-cell is-link">
                      <span className="dd-hub-title">{service.title}</span>
                      <span className="dd-hub-desc">{service.description}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Section>

      {/* R2.6: links to the problem, guide and brand pages (content files that exist). */}
      <Section grey>
        <div className="dd-hub-groups">
          {topicRows.map((row) =>
            row.pages.length ? (
              <section key={row.title} className="dd-hub-group">
                <h2>{row.title}</h2>
                <ul className="dd-grid is-3">
                  {row.pages.map((p) => (
                    <li key={p.url} className="dd-cell">
                      <Link href={p.url} className="dd-link">
                        {p.label} <span aria-hidden="true">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null,
          )}
        </div>
      </Section>

      <section className="dd-cta" data-track-position="cta_band">
        <div className="dd-container">
          <Button href="/contact" size="lg">
            Book a free evaluation
          </Button>
        </div>
      </section>
    </PageShell>
  );
}
