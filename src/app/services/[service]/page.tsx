import { notFound } from 'next/navigation';
import Link from 'next/link';
import { allServices } from '@/data/allServices';
import { serviceLongform } from '@/data/serviceLongform';
import PageShell from '@/components/ui/PageShell';
import Section from '@/components/ui/Section';
import ServiceHero from '@/components/new_components/ServiceHero';
import ServiceFeatures from '@/components/new_components/ServiceFeatures';
import ServiceProcess from '@/components/new_components/ServiceProcess';
import ServiceCTA from '@/components/new_components/ServiceCTA';
import ServiceFAQ from '@/components/new_components/ServiceFAQ';
import SiteLeadForm from '@/components/forms/SiteLeadForm';
import { serviceSchema, breadcrumbSchema, faqSchema } from '@/lib/structuredData';
import { coreServicePages, getCoreServicePage } from '@/data/corePages';
import CorePageLayout from '@/components/corePage/CorePageLayout';
import TopicTemplate, { topicMetadata } from '@/components/templates/TopicTemplate';
import { allTopicPages, getTopicPage, topicPagesOfType } from '@/lib/content';
import type { LabPhotoCode } from '@/data/labPhotos';
import { SITE_URL } from '@/lib/site';
import { GONE_SERVICE_IDS } from '@/lib/gone';
import { NOINDEX_SERVICE_IDS } from '@/lib/noindex';
import '@/components/services/services.css';

// R1.6: the heroImage in allServices.ts is an Unsplash stock photo on every page; the design uses a
// real lab photo instead, picked per page here (the data file is left as it is).
const HERO_PHOTO: Record<string, LabPhotoCode> = {
  'windows-recovery': 'P16',
  'mac-recovery': 'P4',
  'file-recovery': 'P13',
  'data-cloning': 'P2',
  'remote-recovery': 'P16',
  'linux-recovery': 'P3',
  'unix-recovery': 'P15',
  'data-duplication': 'P17',
  'data-backup': 'P15',
  'email-recovery': 'P13',
  'data-security': 'P11',
  'email-security': 'P16',
};

export const dynamicParams = false;

type ServiceParams = { service: string };

interface ServicePageProps {
  params: Promise<ServiceParams>;
}

export async function generateStaticParams(): Promise<ServiceParams[]> {
  const ids = new Set(
    [
      ...coreServicePages.map((page) => page.id),
      ...allServices.map((service) => service.id),
      // R2.2: service pages from content/service/<slug>.mdx (new ones and upgrades of existing ids).
      ...topicPagesOfType('service').map((page) => page.url.split('/').pop()!),
    ].filter((id) => !GONE_SERVICE_IDS.includes(id)),
  );
  return Array.from(ids, (service) => ({ service }));
}

export async function generateMetadata({ params }: ServicePageProps) {
  const { service } = await params;
  // R2.2: a content/service file wins (e.g. /services/mac-recovery, status: upgrade).
  const topic = getTopicPage(`/services/${service}`);
  if (topic) return topicMetadata(topic);
  const corePage = getCoreServicePage(service);

  if (corePage) {
    return {
      title: { absolute: corePage.seoTitle },
      description: corePage.seoDescription,
      openGraph: {
        title: corePage.seoTitle,
        description: corePage.seoDescription,
        type: 'website',
        images: ['/images/og-image.jpg'],
        url: `${SITE_URL}${corePage.path}`,
      },
      twitter: {
        card: 'summary_large_image',
        title: corePage.seoTitle,
        description: corePage.seoDescription,
        images: ['/images/og-image.jpg'],
      },
      alternates: {
        canonical: `${SITE_URL}${corePage.path}`,
      },
      robots: { index: true, follow: true },
    };
  }

  const serviceData = allServices.find((s) => s.id === service);

  if (!serviceData) {
    notFound();
  }

  const seoTitle = `${serviceData.title} | No Data No Charge`;
  const seoDescription = `${serviceData.description} Free evaluation in Columbia MD. No data, no charge. Call (410) 937-7332.`.slice(0, 160);

  return {
    title: seoTitle,
    description: seoDescription,
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      type: 'website',
      url: `${SITE_URL}/services/${service}`,
    },
    alternates: {
      canonical: `${SITE_URL}/services/${service}`,
    },
    robots: { index: !NOINDEX_SERVICE_IDS.includes(service), follow: true },
  };
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { service } = await params;
  const topic = getTopicPage(`/services/${service}`);
  if (topic) return <TopicTemplate page={topic} pages={allTopicPages()} />;
  const corePage = getCoreServicePage(service);

  if (corePage) {
    return <CorePageLayout page={corePage} />;
  }

  const serviceData = allServices.find((s) => s.id === service);

  if (!serviceData) {
    notFound();
  }

  const longform = serviceLongform[serviceData.id];
  const faqs = longform?.faqs || serviceData.faq || [];
  const relatedLocations = [
    { slug: 'columbia-md', name: 'Columbia, MD lab' },
    { slug: 'tysons-va', name: 'Tysons, VA office' },
    { slug: 'baltimore-md', name: 'Baltimore service area' },
    { slug: 'washington-dc', name: 'Washington DC service area' },
  ];

  const breadcrumbData = [
    { name: 'Home', url: SITE_URL },
    { name: 'Services', url: `${SITE_URL}/services` },
    { name: serviceData.title, url: `${SITE_URL}/services/${serviceData.id}` },
  ];

  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema(serviceData)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbData)) }}
      />
      {faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(faqs)) }}
        />
      )}

      <ServiceHero
        crumbs={[
          { name: 'Services', href: '/services' },
          { name: serviceData.title, href: `/services/${serviceData.id}` },
        ]}
        crumbSchema={false}
        title={serviceData.title}
        subtitle={serviceData.subtitle}
        description={longform ? longform.paragraphs[0] : serviceData.description}
        photo={{ code: HERO_PHOTO[serviceData.id] ?? 'P16' }}
        primaryButton={serviceData.ctaSection.primaryButton}
        secondaryButton={serviceData.ctaSection.secondaryButton}
        urgencyText={serviceData.ctaSection.urgencyText}
      />

      {longform && (
        <Section>
          <div className="dd-prose">
            {longform.paragraphs.map((p) => (
              <p key={p.slice(0, 32)}>{p}</p>
            ))}
          </div>
        </Section>
      )}

      <ServiceFeatures
        features={serviceData.features}
        benefits={serviceData.benefits}
        detailedFeatures={serviceData.detailedFeatures}
        detailedBenefits={serviceData.detailedBenefits}
      />

      <ServiceProcess process={serviceData.process} additionalContent={serviceData.additionalContent} />

      <ServiceFAQ faqs={faqs} />

      <Section tight>
        <h2 className="dd-h2">Labs and service areas</h2>
        <ul className="dd-svc-areas">
          {relatedLocations.map((loc) => (
            <li key={loc.slug}>
              <Link href={`/${loc.slug}`}>{loc.name}</Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <div className="dd-split is-wide-right">
          <div>
            <h2 className="dd-h2">Free evaluation</h2>
            <p className="dd-lead mt-6">
              No data, no charge. Tell us what failed.{' '}
              <Link href="/mail-in-data-recovery">Shipping to our lab and back is free.</Link>
            </p>
          </div>
          <SiteLeadForm />
        </div>
      </Section>

      <ServiceCTA ctaSection={serviceData.ctaSection} />
    </PageShell>
  );
}
