import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLocationBySlug, getAllLocationSlugs, isVirginia } from '@/data/locations';
import { locationCopy } from '@/data/locationCopy';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import LocationHero from '@/components/locations/LocationHero';
import LocationServices from '@/components/locations/LocationServices';
import LocationPickup from '@/components/locations/LocationPickup';
import LocationUniqueContent from '@/components/locations/LocationUniqueContent';
import LocationTrustSignals from '@/components/locations/LocationTrustSignals';
import LocationContact from '@/components/locations/LocationContact';
import LocationTestimonials from '@/components/locations/LocationTestimonials';
import LocationFAQ from '@/components/locations/LocationFAQ';
import LocationLeadForm from '@/components/locations/LocationLeadForm';
import { INLINE_FORM_PAGES, LEAD_FORM_ID } from '@/data/inlineFormPages';
import JsonLd from '@/components/seo/JsonLd';
import { COLUMBIA_ID, TYSONS_ID, faqSchema } from '@/lib/structuredData';
import { SITE_URL, telHref } from '@/lib/site';
import Link from 'next/link';

export const dynamicParams = false;

interface LocationPageProps {
  params: Promise<{ location: string }>;
}

export async function generateStaticParams() {
  return getAllLocationSlugs().map((slug) => ({ location: slug }));
}

export async function generateMetadata({ params }: LocationPageProps): Promise<Metadata> {
  const { location: locationSlug } = await params;
  const location = getLocationBySlug(locationSlug);
  const copy = locationCopy[locationSlug];

  if (!location || !copy) {
    notFound();
  }

  const canonical = `${SITE_URL}/${location.slug}`;

  return {
    title: copy.seoTitle,
    description: copy.seoDescription,
    alternates: { canonical },
    openGraph: {
      title: copy.seoTitle,
      description: copy.seoDescription,
      url: canonical,
      siteName: 'DiskDoctor Data Recovery',
      type: 'website',
      locale: 'en_US',
    },
    robots: { index: true, follow: true },
  };
}

export default async function LocationPage({ params }: LocationPageProps) {
  const { location: locationSlug } = await params;
  const location = getLocationBySlug(locationSlug);
  const copy = locationCopy[locationSlug];

  if (!location || !copy) {
    notFound();
  }

  const pageUrl = `${SITE_URL}/${location.slug}`;
  // SEO v7, V2: inline 2-step form on /columbia-md and /tysons-va; their free-evaluation buttons scroll to it.
  const formHref = INLINE_FORM_PAGES[location.slug] ? `#${LEAD_FORM_ID}` : undefined;
  // The Columbia and Tysons LocalBusiness entities are defined once in the root layout;
  // location pages reference them by @id instead of redefining them. Virginia pages only ever
  // reference the Tysons office (brief 9 Nov, section 6).
  const officeId = isVirginia(location) ? TYSONS_ID : COLUMBIA_ID;
  const structuredData =
    copy.kind === 'lab'
      ? {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': `${pageUrl}#webpage`,
          url: pageUrl,
          // The rendered <title> (root layout template adds the brand).
          name: `${copy.seoTitle} | Disk Doctors`,
          description: copy.seoDescription,
          about: { '@id': officeId },
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: `Data recovery serving ${location.fullName}`,
          description: copy.directAnswer,
          url: pageUrl,
          provider: { '@id': officeId },
          areaServed: {
            '@type': 'City',
            name: location.city,
          },
        };

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-foreground)] font-[var(--font-sans)]">
      <JsonLd data={structuredData} />
      <JsonLd data={faqSchema(copy.faqs)} />
      <Header />
      <main>
        <LocationHero location={location} copy={copy} formHref={formHref} />
        {formHref && <LocationLeadForm slug={location.slug} />}
        <LocationUniqueContent location={location} copy={copy} />
        <LocationPickup phone={location.officePhone ?? location.phone} />
        <LocationServices location={location} serviceIds={copy.relatedServiceIds} />
        <LocationTrustSignals location={location} />
        <LocationTestimonials location={location} reviews={copy.reviews} />
        <LocationFAQ location={location} faqs={copy.faqs} />
        <section className="py-8">
          <div className="container mx-auto px-4 text-center text-sm text-[var(--color-text-secondary)]">
            Also see{' '}
            {copy.relatedLocationSlugs.map((slug, i) => (
              <span key={slug}>
                {i > 0 ? ', ' : ''}
                <Link href={`/${slug}`} className="text-[var(--color-primary)] hover:underline">
                  {slug.replace('-', ' ')}
                </Link>
              </span>
            ))}
            . Call{' '}
            <a href={telHref(location.officePhone ?? location.phone)} className="font-semibold text-[var(--color-primary)]">
              {location.officePhone ?? location.phone}
            </a>
          </div>
        </section>
        <LocationContact location={location} formHref={formHref} />
      </main>
      <Footer />
    </div>
  );
}
