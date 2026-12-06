import type { Metadata } from 'next';
import CorePageLayout from '@/components/corePage/CorePageLayout';
import { freePickupAndReturn } from '@/data/corePages';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: freePickupAndReturn.seoTitle },
  description: freePickupAndReturn.seoDescription,
  openGraph: {
    title: freePickupAndReturn.seoTitle,
    description: freePickupAndReturn.seoDescription,
    type: 'website',
    images: ['/images/og-image.jpg'],
    url: `${SITE_URL}${freePickupAndReturn.path}`,
  },
  twitter: {
    card: 'summary_large_image',
    title: freePickupAndReturn.seoTitle,
    description: freePickupAndReturn.seoDescription,
    images: ['/images/og-image.jpg'],
  },
  alternates: {
    canonical: `${SITE_URL}${freePickupAndReturn.path}`,
  },
};

export default function FreePickupAndReturnPage() {
  return <CorePageLayout page={freePickupAndReturn} />;
}
