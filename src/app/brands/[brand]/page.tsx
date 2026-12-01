import { notFound } from 'next/navigation';
import TopicTemplate, { topicMetadata } from '@/components/templates/TopicTemplate';
import { allTopicPages, getTopicPage, topicPagesOfType } from '@/lib/content';

// R1.7 brand pages: /brands/<brand>, one per content/brand/<brand>.mdx. Only slugs with a file exist.
export const dynamicParams = false;

type Params = { brand: string };

export function generateStaticParams(): Params[] {
  return topicPagesOfType('brand').map((p) => ({ brand: p.url.split('/').pop()! }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { brand } = await params;
  const page = getTopicPage(`/brands/${brand}`);
  return page ? topicMetadata(page) : {};
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { brand } = await params;
  const page = getTopicPage(`/brands/${brand}`);
  if (!page) notFound();
  return <TopicTemplate page={page} pages={allTopicPages()} />;
}
