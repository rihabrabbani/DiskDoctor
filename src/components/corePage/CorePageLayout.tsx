import type { ReactNode } from 'react';
import Link from 'next/link';
import PageShell from '@/components/ui/PageShell';
import Section from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import { ArrowLink } from '@/components/ui/Button';
import Callout from '@/components/ui/Callout';
import PhotoFigure from '@/components/ui/PhotoFigure';
import { ReviewCard, ReviewGrid, fromReviewCase } from '@/components/ui/Review';
import ServiceHero, { type ServiceHeroPhoto } from '@/components/new_components/ServiceHero';
import ServiceFAQ from '@/components/new_components/ServiceFAQ';
import ScenarioCard from '@/components/scenarios/ScenarioCard';
import SiteLeadForm from '@/components/forms/SiteLeadForm';
import type { CorePage, CorePageSection } from '@/data/corePages/types';
import { LAB_PHOTOS, type LabPhotoCode } from '@/data/labPhotos';
import { reviewCases } from '@/data/reviewCases';
import { scenarios } from '@/data/scenarios';
import { breadcrumbSchema, coreServiceSchema, faqSchema } from '@/lib/structuredData';
import { PHONE_TEL, SITE_URL } from '@/lib/site';
import '@/components/services/services.css';

const heroCta = {
  primaryButton: 'Book a free evaluation',
  secondaryButton: '24/7: (410) 937-7332',
};

// "Stop / what not to do" sections are shown as the warning callout.
const isWarning = (heading: string) => /^stop\b|not to do|not do\b/i.test(heading);

// The hero photo: a lab photo (StaticImageData from labPhotos.ts) keeps its own alt and caption.
function heroPhoto(page: CorePage): ServiceHeroPhoto {
  const code = (Object.keys(LAB_PHOTOS) as LabPhotoCode[]).find((c) => LAB_PHOTOS[c].src === page.heroImage);
  return code
    ? { code, position: page.heroImagePosition }
    : { src: page.heroImage, alt: page.heroImageAlt || page.h1, position: page.heroImagePosition };
}

// Part B: a paragraph or bullet may carry inline links as [label](/path). Text without them renders as before.
function rich(text: string): ReactNode {
  const parts = text.split(/(\[[^\]]+\]\([^)\s]+\))/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    return m ? (
      <Link key={i} href={m[2]}>
        {m[1]}
      </Link>
    ) : (
      part
    );
  });
}

function SectionBody({ section }: { section: CorePageSection }) {
  return (
    <div className="dd-prose">
      {section.paragraphs?.map((paragraph) => <p key={paragraph.slice(0, 40)}>{rich(paragraph)}</p>)}
      {section.bullets && section.bullets.length > 0 && (
        <ul>
          {section.bullets.map((bullet) => (
            <li key={bullet.slice(0, 40)}>{rich(bullet)}</li>
          ))}
        </ul>
      )}
      {section.image && (
        <PhotoFigure
          src={section.image.src}
          alt={section.image.alt}
          caption={section.image.caption ?? false}
          aspect="16 / 9"
          sizes="(min-width: 1024px) 720px, 100vw"
          className="dd-section-photo"
        />
      )}
      {section.table && (
        <div className="dd-svc-table">
          <table>
            <thead>
              <tr>
                {section.table.columns.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.table.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row">
                        {cell}
                      </th>
                    ) : (
                      <td key={i}>{cell}</td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {section.closing?.map((paragraph) => <p key={paragraph.slice(0, 40)}>{rich(paragraph)}</p>)}
      {section.link && (
        <p>
          <ArrowLink href={section.link.href}>{section.link.label}</ArrowLink>
        </p>
      )}
    </div>
  );
}

export default function CorePageLayout({ page }: { page: CorePage }) {
  const isServicePage = page.path.startsWith('/services/');
  const breadcrumbs = [
    { name: 'Home', url: SITE_URL },
    ...(isServicePage ? [{ name: 'Services', url: `${SITE_URL}/services` }] : []),
    { name: page.h1, url: `${SITE_URL}${page.path}` },
  ];
  const crumbs = [...(isServicePage ? [{ name: 'Services', href: '/services' }] : []), { name: page.h1, href: page.path }];

  // The sections after the long-form copy alternate white and grey.
  const after: ((grey: boolean) => ReactNode)[] = [];

  if (page.reviewIds && page.reviewIds.length > 0) {
    const reviews = page.reviewIds.map((id) => fromReviewCase(reviewCases[id]));
    after.push((grey) => (
      <Section grey={grey} key="reviews">
        <SectionHead title={page.reviewsHeading || 'Recent recoveries, in our clients’ words'} />
        {reviews.length === 1 ? (
          <div className="dd-measure">
            <ReviewCard review={reviews[0]} feature />
          </div>
        ) : (
          <ReviewGrid reviews={reviews} columns={2} />
        )}
      </Section>
    ));
  }

  if (page.scenarioIds && page.scenarioIds.length > 0) {
    const ids = page.scenarioIds;
    after.push((grey) => (
      <Section grey={grey} key="scenarios">
        <SectionHead title={page.scenariosHeading || 'How we handle common failures'} />
        <div className={`dd-scenarios is-${Math.min(ids.length, 3)}`}>
          {ids.map((id) => (
            <ScenarioCard key={id} scenario={scenarios[id]} />
          ))}
        </div>
      </Section>
    ));
  }

  after.push((grey) => <ServiceFAQ faqs={page.faqs} grey={grey} key="faq" />);

  after.push((grey) => (
    <Section grey={grey} key="where">
      <div className={page.labPhoto ? 'dd-split' : ''}>
        <div>
          <h2 className="dd-h2">Where the work is done</h2>
          <p className="dd-lead mt-6">
            All recovery work happens at our <Link href="/columbia-md">Columbia, MD lab</Link> (walk-in Mon–Fri, 8:30
            a.m.–5:00 p.m.). Our <Link href="/tysons-va">Tysons, VA office</Link> takes walk-ins Mon–Fri, 9 a.m.–5 p.m.{' '}
            {page.path === '/mail-in-data-recovery' ? (
              'Ship your drive to us free both ways'
            ) : (
              <Link href="/mail-in-data-recovery">Ship your drive to us free both ways</Link>
            )}
            .{' '}
            {page.path === '/free-pickup-and-return' ? 'Free pickup and return' : <Link href="/free-pickup-and-return">Free pickup and return</Link>}{' '}
            across Maryland, Northern Virginia and DC. 24/7 emergency line: <a href={PHONE_TEL}>(410) 937-7332</a>.
          </p>
          {page.relatedLinks && page.relatedLinks.length > 0 && (
            <p className="dd-svc-related">
              Related:{' '}
              {page.relatedLinks.map((link, index) => (
                <span key={link.href}>
                  {index > 0 ? ' · ' : ''}
                  <Link href={link.href}>{link.label}</Link>
                </span>
              ))}
            </p>
          )}
        </div>
        {page.labPhoto && <PhotoFigure code={page.labPhoto} sizes="(min-width: 960px) 50vw, 100vw" aspect="3 / 2" />}
      </div>
    </Section>
  ));

  after.push((grey) => (
    // id="schedule": the pickup page's hero button jumps here (scroll-margin clears the sticky header).
    <Section grey={grey} key="form" trackPosition="form_intro" id="schedule" className="dd-svc-form">
      <div className="dd-split is-wide-right">
        <div>
          <h2 className="dd-h2">{page.formHeading ?? 'Book a free evaluation'}</h2>
          <p className="dd-lead mt-6">
            {page.formIntro ??
              'Tell us what failed. We reply within one business day, and you get a fixed quote before any paid work. No data, no charge.'}
          </p>
        </div>
        <SiteLeadForm {...(page.formTitle ? { title: page.formTitle } : {})} {...(page.formSubmitLabel ? { submitLabel: page.formSubmitLabel } : {})} />
      </div>
    </Section>
  ));

  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(coreServiceSchema(page)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbs)) }} />
      {page.faqs.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(page.faqs)) }} />
      )}

      <ServiceHero
        crumbs={crumbs}
        crumbSchema={false}
        title={page.h1}
        subtitle={page.heroEyebrow}
        description={page.heroIntro}
        photo={heroPhoto(page)}
        primaryButton={page.heroPrimary?.label ?? heroCta.primaryButton}
        primaryHref={page.heroPrimary?.href}
        secondaryButton={heroCta.secondaryButton}
        showImageBadges={!page.heroImageAlt}
      />

      <Section>
        <div className="dd-svc-blocks">
          {page.sections.map((section) =>
            isWarning(section.heading) ? (
              <div key={section.heading} className="dd-svc-callout">
                <Callout title={section.heading}>
                  <SectionBody section={section} />
                </Callout>
              </div>
            ) : (
              <div key={section.heading} className="dd-svc-block">
                <h2>{section.heading}</h2>
                <SectionBody section={section} />
              </div>
            ),
          )}
        </div>
        {page.realQuestion && (
          <aside className="dd-svc-question">
            <p className="dd-eyebrow">A real question from {page.realQuestion.subreddit}</p>
            <p className="dd-svc-question-title">
              <a href={page.realQuestion.url} target="_blank" rel="noopener nofollow">
                {page.realQuestion.title} <span aria-hidden="true">↗</span>
              </a>
            </p>
            <p>
              <strong>Our answer:</strong> {page.realQuestion.answer}
            </p>
          </aside>
        )}
      </Section>

      {after.map((render, i) => render(i % 2 === 0))}
    </PageShell>
  );
}
