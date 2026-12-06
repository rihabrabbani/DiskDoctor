import Link from 'next/link';
import type { Metadata } from 'next';
import PageShell from '@/components/ui/PageShell';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import Faq from '@/components/ui/Faq';
import PhotoFigure from '@/components/ui/PhotoFigure';
import { ReviewCard, RatingLine, trustReview } from '@/components/ui/Review';
import SiteLeadForm from '@/components/forms/SiteLeadForm';
import { topicComponents } from './TopicComponents';
import { renderMdx, type MdxComponents } from '@/lib/mdx';
import type { TopicPage } from '@/lib/content';
import { headerServiceNav } from '@/data/navigation';
import { locations } from '@/data/locations';
import { allServices } from '@/data/allServices';
import { coreServicePages, dataRecoveryCost, mailInDataRecovery } from '@/data/corePages';
import { livePosts } from '@/lib/blog';
import { GONE_SERVICE_IDS } from '@/lib/gone';
import { breadcrumbSchema, COLUMBIA_ID, TYSONS_ID, ORGANIZATION_ID } from '@/lib/structuredData';
import { PHONE_DISPLAY, PHONE_TEL, SITE_URL, absoluteUrl } from '@/lib/site';
import { INLINE_FORM_PAGES } from '@/data/inlineFormPages';
import type { Crumb } from '@/components/ui/Breadcrumbs';
import './topic.css';

// R1.7 + R1-D2: one template for problem, brand, guide and hub pages in SEO OPS's schema
// (docs/rebuild/content/SCHEMA.md). Top: breadcrumbs, H1, the direct answer, one verbatim Google review,
// phone, and the quote form (SiteLeadForm → HubSpot contact form). Then the MDX body, which places
// <StopCallout>, <Process />, <CostDrivers />, <Diagram />, <RealQuestion /> and <QuoteCTA /> itself, next to
// the hero photo; the second review (reviewAlt); FAQ (server <details> + FAQPage); links up to the parent
// and across. Virginia pages (region va): Tysons phone, rating and reviews only, no lab photos
// (src/lib/content.ts refuses files that break the rule).

const SERVICE_LABEL = Object.fromEntries(headerServiceNav.map((s) => [s.href, s.label]));
const FIXED: Record<string, string> = {
  '/services': 'All services',
  '/locations': 'All locations',
  '/data-recovery-cost': 'Data recovery cost',
  '/mail-in-data-recovery': 'Ship your drive',
  '/contact': 'Book a free evaluation',
  '/blog': 'Blog',
};

/** URLs the site serves today. Related links to pages that don't exist yet (coming in R2) are left out. */
function servedUrls(pages: TopicPage[]): Set<string> {
  return new Set([
    ...Object.keys(FIXED),
    '/about',
    ...allServices.filter((s) => !GONE_SERVICE_IDS.includes(s.id)).map((s) => `/services/${s.id}`),
    ...coreServicePages.map((p) => p.path),
    dataRecoveryCost.path,
    mailInDataRecovery.path,
    ...locations.map((l) => `/${l.slug}`),
    ...livePosts().map((p) => `/blog/${p.slug}`),
    ...pages.map((p) => p.url),
  ]);
}

function label(url: string, pages: TopicPage[]): string {
  if (SERVICE_LABEL[url]) return SERVICE_LABEL[url];
  const loc = locations.find((l) => `/${l.slug}` === url);
  if (loc) return `Data recovery in ${loc.fullName}`;
  const page = pages.find((p) => p.url === url);
  if (page) return page.h1;
  return FIXED[url] ?? url.split('/').pop()!.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
}

export function topicMetadata(page: TopicPage): Metadata {
  const url = absoluteUrl(page.url);
  return {
    title: { absolute: page.metaTitle },
    description: page.description,
    alternates: { canonical: url },
    openGraph: { title: page.metaTitle, description: page.description, url, type: page.schema === 'Article' ? 'article' : 'website' },
    robots: { index: true, follow: true },
  };
}

function schema(page: TopicPage) {
  const url = absoluteUrl(page.url);
  if (page.schema === 'Article') {
    return {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: page.h1,
      description: page.description,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      author: { '@id': ORGANIZATION_ID },
      publisher: { '@id': ORGANIZATION_ID },
      ...(page.updated ? { dateModified: page.updated } : {}),
    };
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: page.h1,
    description: page.description,
    url,
    serviceType: 'Data Recovery',
    provider: { '@id': page.region === 'va' ? TYSONS_ID : COLUMBIA_ID },
  };
}

export default async function TopicTemplate({ page, pages = [] }: { page: TopicPage; pages?: TopicPage[] }) {
  const va = page.region === 'va';
  const phone = va ? INLINE_FORM_PAGES['tysons-va'].phone : PHONE_DISPLAY;
  const tel = va ? INLINE_FORM_PAGES['tysons-va'].tel : PHONE_TEL;
  const crumbs: Crumb[] = [
    ...(page.parent ? [{ name: label(page.parent, pages), href: page.parent }] : []),
    { name: page.h1, href: page.url },
  ];
  const review = page.review ? trustReview(page.review) : null;
  const reviewAlt = page.reviewAlt ? trustReview(page.reviewAlt) : null;
  const components = topicComponents(page, { phone, tel }) as unknown as MdxComponents;
  const body = page.body ? await renderMdx(page.body, components) : null;
  const served = servedUrls(pages);
  const links = [...(page.parent ? [page.parent] : []), ...page.related.filter((r) => r !== page.parent)].filter((u) => served.has(u));
  const faqs = page.faq.map((f) => ({ question: f.q, answer: f.a }));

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
        title={page.h1}
        wideTitle
        intro={page.answer}
        actions={
          <Button href={tel} variant="ink" size="lg" icon="phone">
            {phone}
          </Button>
        }
        note={
          <div className="dd-topic-hero-proof">
            <RatingLine profile={va ? 'tysons' : 'columbia'} />
            {review && <ReviewCard review={review} />}
          </div>
        }
        aside={
          <div id="free-evaluation">
            <SiteLeadForm phone={phone} tel={tel} va={va} />
          </div>
        }
      />

      {body && (
        <Section flush>
          <div className={page.photo ? 'dd-split is-wide-left' : ''}>
            <div className="dd-prose dd-topic-body">{body}</div>
            {page.photo && (
              <div className="dd-sticky">
                <PhotoFigure code={page.photo} va={va} sizes="(min-width: 960px) 40vw, 100vw" aspect="4 / 5" />
              </div>
            )}
          </div>
        </Section>
      )}

      {reviewAlt && (
        <Section grey tight>
          <ReviewCard review={reviewAlt} feature />
        </Section>
      )}

      {faqs.length > 0 && (
        <Section grey={!reviewAlt}>
          <SectionHead title="Questions" />
          <Faq schema items={faqs} />
        </Section>
      )}

      {links.length > 0 && (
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
      )}
    </PageShell>
  );
}
