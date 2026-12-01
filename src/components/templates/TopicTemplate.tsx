import Link from 'next/link';
import type { Metadata } from 'next';
import PageShell from '@/components/ui/PageShell';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import Callout from '@/components/ui/Callout';
import ProcessSteps from '@/components/ui/ProcessSteps';
import Faq from '@/components/ui/Faq';
import Diagram from '@/components/ui/Diagram';
import PhotoFigure from '@/components/ui/PhotoFigure';
import CtaBand from '@/components/ui/CtaBand';
import { ReviewCard, fromReviewCase, fromTestimonial, trustReview, type Review } from '@/components/ui/Review';
import ContentLeadForm from './ContentLeadForm';
import { DIAGRAMS } from '@/components/diagrams';
import { renderMdx } from '@/lib/mdx';
import { isReviewCaseId, type TopicPage } from '@/lib/content';
import { reviewCases } from '@/data/reviewCases';
import { testimonials } from '@/data/testimonials';
import { recoverySteps } from '@/data/services';
import { headerServiceNav } from '@/data/navigation';
import { locations } from '@/data/locations';
import { PRICING_STEPS } from '@/lp/trust';
import type { LabPhotoCode } from '@/data/labPhotos';
import { breadcrumbSchema, COLUMBIA_ID, TYSONS_ID, ORGANIZATION_ID } from '@/lib/structuredData';
import { PHONE_DISPLAY, PHONE_TEL, SITE_URL, absoluteUrl } from '@/lib/site';
import { INLINE_FORM_PAGES } from '@/data/inlineFormPages';
import type { Crumb } from '@/components/ui/Breadcrumbs';

// R1.7: one template for the problem, brand, guide and state-hub pages. Top to bottom: H1 (the search
// query), the direct answer, one verbatim review, quote form + phone; then "stop using the drive", what's
// happening (MDX body + one diagram), what the lab does (process with real photos), what affects the cost
// (never prices), FAQ, links up to the parent and across. Virginia pages (region va): no lab, Columbia or
// Maryland anywhere (src/lib/content.ts refuses such files), Tysons reviews only, Tysons phone, no lab photos.

const SERVICE_LABEL = Object.fromEntries(headerServiceNav.map((s) => [s.href, s.label]));

function label(path: string, pages: TopicPage[]): string {
  if (SERVICE_LABEL[path]) return SERVICE_LABEL[path];
  const loc = locations.find((l) => `/${l.slug}` === path);
  if (loc) return `Data recovery in ${loc.fullName}`;
  const page = pages.find((p) => p.path === path);
  if (page) return page.title;
  const fixed: Record<string, string> = {
    '/services': 'All services',
    '/locations': 'All locations',
    '/data-recovery-cost': 'Data recovery cost',
    '/mail-in-data-recovery': 'Ship your drive',
    '/contact': 'Get a free quote',
    '/blog': 'Blog',
  };
  return fixed[path] ?? path;
}

function review(id: string | undefined): Review | null {
  if (!id) return null;
  if (isReviewCaseId(id)) return fromReviewCase(reviewCases[id]);
  const t = id.match(/^testimonial-(\d+)$/);
  if (t) {
    const found = testimonials.find((x) => x.id === Number(t[1]));
    return found ? fromTestimonial(found) : null;
  }
  return trustReview(id);
}

function parentOf(page: TopicPage): Crumb {
  if (page.type === 'problem') {
    const href = `/services/${page.service}`;
    return { name: SERVICE_LABEL[href] ?? page.service!, href };
  }
  if (page.type === 'state') return { name: 'Locations', href: '/locations' };
  return { name: 'Services', href: '/services' };
}

export function topicMetadata(page: TopicPage): Metadata {
  const url = absoluteUrl(page.path);
  return {
    title: page.metaTitle ?? page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: { title: page.metaTitle ?? page.title, description: page.description, url, type: page.type === 'guide' ? 'article' : 'website' },
    robots: { index: true, follow: true },
  };
}

function schema(page: TopicPage) {
  const url = absoluteUrl(page.path);
  const provider = { '@id': page.region === 'va' ? TYSONS_ID : COLUMBIA_ID };
  if (page.type === 'guide') {
    return {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: page.title,
      description: page.description,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      author: { '@id': ORGANIZATION_ID },
      publisher: { '@id': ORGANIZATION_ID },
      ...(page.publishDate ? { datePublished: page.publishDate } : {}),
      ...(page.updated || page.publishDate ? { dateModified: page.updated ?? page.publishDate } : {}),
    };
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: page.title,
    description: page.description,
    url,
    serviceType: 'Data Recovery',
    provider,
  };
}

export default async function TopicTemplate({ page, pages = [] }: { page: TopicPage; pages?: TopicPage[] }) {
  const va = page.region === 'va';
  const form = va ? INLINE_FORM_PAGES['content-va'] : INLINE_FORM_PAGES['content-md'];
  const phone = va ? form.phone : PHONE_DISPLAY;
  const tel = va ? form.tel : PHONE_TEL;
  const parent = parentOf(page);
  const crumbs: Crumb[] = page.type === 'guide' ? [{ name: page.title, href: page.path }] : [parent, { name: page.title, href: page.path }];
  const rv = review(page.review);
  const body = page.body ? await renderMdx(page.body) : null;
  const DiagramSvg = page.diagram ? DIAGRAMS[page.diagram] : null;
  const steps = va
    ? PRICING_STEPS.map((s) => ({ title: s.title, text: s.text }))
    : recoverySteps.map((s) => ({ title: s.title, text: s.description, photo: s.photo as LabPhotoCode }));
  const links = [parent.href, ...page.related.filter((r) => r !== parent.href)];

  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema(page)) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema([{ name: 'Home', url: SITE_URL }, ...crumbs.map((c) => ({ name: c.name, url: absoluteUrl(c.href) }))])),
        }}
      />

      <PageHero
        grey
        crumbs={crumbs}
        crumbSchema={false}
        title={page.title}
        wideTitle
        intro={page.answer}
        actions={
          <Button href={tel} variant="ink" size="lg" icon="phone">
            {phone}
          </Button>
        }
        note={rv ? <div className="mt-4" style={{ maxWidth: 620 }}><ReviewCard review={rv} /></div> : undefined}
        aside={<ContentLeadForm variant={form.variant} phone={form.phone} tel={form.tel} serviceState={form.serviceState} />}
      />

      {page.stop.length > 0 && (
        <Section flush tight>
          <Callout title={page.stopHeading ?? 'Stop using the drive'}>
            <ul>
              {page.stop.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </Callout>
        </Section>
      )}

      {(body || DiagramSvg) && (
        <Section>
          <div className={!va && page.photo ? 'dd-split is-wide-left' : ''}>
            <div>
              <SectionHead title={page.bodyHeading ?? (page.type === 'guide' ? 'The short version' : "What's happening to the drive")} />
              {body && <div className="dd-prose">{body}</div>}
              {DiagramSvg && (
                <div className="mt-10">
                  <Diagram caption={page.diagramCaption}>
                    <DiagramSvg />
                  </Diagram>
                </div>
              )}
            </div>
            {!va && page.photo && <PhotoFigure code={page.photo} sizes="(min-width: 960px) 40vw, 100vw" aspect="4 / 5" />}
          </div>
        </Section>
      )}

      <Section grey>
        <SectionHead
          title={page.processHeading ?? (va ? 'What happens next' : 'What the lab does')}
          intro={page.processIntro}
        />
        <ProcessSteps steps={steps} va={va} />
      </Section>

      {page.costFactors.length > 0 && (
        <Section>
          <div className="dd-split">
            <SectionHead title={page.costHeading ?? 'What affects the cost'} />
            <div>
              <ul className="dd-list">
                {page.costFactors.map((c) => (
                  <li key={c}>
                    <p>{c}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-6">
                <Link href="/data-recovery-cost" className="dd-link">
                  How pricing works <span aria-hidden="true">→</span>
                </Link>
              </p>
            </div>
          </div>
        </Section>
      )}

      {page.faq.length > 0 && (
        <Section grey>
          <SectionHead title="Questions" />
          <Faq schema items={page.faq.map((f) => ({ question: f.q, answer: f.a }))} />
        </Section>
      )}

      <Section>
        <SectionHead title="Related" />
        <ul className="dd-grid is-3">
          {links.map((href) => (
            <li key={href} className="dd-cell">
              <Link href={href} className="dd-link">
                {label(href, pages)} <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand title="Get a free quote" text={page.answer} phone={phone} tel={tel} />
    </PageShell>
  );
}
