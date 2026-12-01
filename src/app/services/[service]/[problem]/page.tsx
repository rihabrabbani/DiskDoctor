import { notFound } from 'next/navigation';
import TopicTemplate, { topicMetadata } from '@/components/templates/TopicTemplate';
import { allTopicPages, getTopicPage } from '@/lib/content';

// R1.7 problem pages: /services/<service>/<problem>, one per content/problems/<service>/<problem>.mdx.
// Only slugs with a file exist; anything else is a 404.
export const dynamicParams = false;

type Params = { service: string; problem: string };

export function generateStaticParams({ params }: { params: { service: string } }): Params[] {
  return allTopicPages()
    .filter((p) => p.type === 'problem' && p.service === params.service)
    .map((p) => ({ service: p.service!, problem: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { service, problem } = await params;
  const page = getTopicPage(`/services/${service}/${problem}`);
  return page ? topicMetadata(page) : {};
}

export default async function ProblemPage({ params }: { params: Promise<Params> }) {
  const { service, problem } = await params;
  const page = getTopicPage(`/services/${service}/${problem}`);
  if (!page) notFound();
  return <TopicTemplate page={page} pages={allTopicPages()} />;
}
