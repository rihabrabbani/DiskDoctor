import { notFound } from 'next/navigation';
import TopicTemplate, { topicMetadata } from '@/components/templates/TopicTemplate';
import { allTopicPages, getTopicPage, topicPagesOfType } from '@/lib/content';

// R1.7 problem pages: /services/<service>/<problem>, one per content/problem/<problem>.mdx (its url).
// Only slugs with a file exist; anything else is a 404.
export const dynamicParams = false;

type Params = { service: string; problem: string };

export function generateStaticParams({ params }: { params: { service: string } }): Params[] {
  return topicPagesOfType('problem')
    .map((p) => p.url.split('/'))
    .filter((parts) => parts[2] === params.service)
    .map((parts) => ({ service: parts[2], problem: parts[3] }));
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
