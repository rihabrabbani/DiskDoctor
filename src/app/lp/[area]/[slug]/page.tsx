import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import TrustPage from '@/components/lp/trust/TrustPage';
import { SITE_URL } from '@/lib/site';
import { TRUST_PAGES, trustPage, trustPath } from '@/lp/trust';

type Params = { area: string; slug: string };

// Ads brief 29 Nov 2026: the 59 pages in src/lp/trust/pages.json (44 /lp/md/…, 15 /lp/va/…), all
// prerendered. Anything else under /lp/{area}/ is a 404. /lp/raid-nas-server has its own route.
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return TRUST_PAGES.map((p) => ({ area: p.region, slug: p.slug }));
}

function resolve({ area, slug }: Params) {
  const page = trustPage(area, slug);
  if (!page) notFound();
  return page;
}

// noindex, follow (also sent as X-Robots-Tag from next.config), canonical = self, never in the sitemap.
export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const page = resolve(await params);
  const url = `${SITE_URL}${trustPath(page)}`;
  const title = page.meta_title;
  const description = page.meta_description;
  return {
    title: { absolute: title },
    description,
    // Own og/twitter text on every page: the site default names Columbia, which VA pages must not.
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url,
      siteName: 'Disk Doctors',
      title,
      description,
      images: [{ url: '/images/og-image.jpg', width: 1200, height: 630, alt: 'Disk Doctors data recovery' }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/images/og-image.jpg'] },
    alternates: { canonical: url },
    robots: { index: false, follow: true },
  };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  return <TrustPage page={resolve(await params)} />;
}
