import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import TopicTemplate from '@/components/templates/TopicTemplate';
import { fixture, type ContentType } from '@/lib/content';

// R1.7: each content template rendered from its fixture (content/_fixtures/<type>.mdx). Development only:
// a 404 in production builds, noindex, never in the sitemap.
export const metadata: Metadata = { title: 'Template preview (dev only)', robots: { index: false, follow: false } };

const TYPES: ContentType[] = ['problem', 'brand', 'guide', 'state'];

export default async function DevTemplatePage({ params }: { params: Promise<{ type: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { type } = await params;
  if (!TYPES.includes(type as ContentType)) notFound();
  return <TopicTemplate page={fixture(type as ContentType)} />;
}
