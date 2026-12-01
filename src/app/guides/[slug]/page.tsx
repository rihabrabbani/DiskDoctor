import { notFound } from 'next/navigation';
import TopicTemplate, { topicMetadata } from '@/components/templates/TopicTemplate';
import { allTopicPages, getTopicPage, topicPagesOfType } from '@/lib/content';

// R1.7 guide pages: /guides/<slug>, one per content/guide/<slug>.mdx. Only slugs with a file exist.
export const dynamicParams = false;

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return topicPagesOfType('guide').map((p) => ({ slug: p.url.split('/').pop()! }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const page = getTopicPage(`/guides/${slug}`);
  return page ? topicMetadata(page) : {};
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const page = getTopicPage(`/guides/${slug}`);
  if (!page) notFound();
  return <TopicTemplate page={page} pages={allTopicPages()} />;
}
