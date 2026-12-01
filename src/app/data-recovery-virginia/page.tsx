import { notFound } from 'next/navigation';
import TopicTemplate, { topicMetadata } from '@/components/templates/TopicTemplate';
import { allTopicPages, getTopicPage } from '@/lib/content';

// R1.7 state hub: /data-recovery-virginia from content/hub/data-recovery-virginia.mdx. Without the file this URL is a 404.
const PATH = '/data-recovery-virginia';

export function generateMetadata() {
  const page = getTopicPage(PATH);
  return page ? topicMetadata(page) : {};
}

export default function StateHubPage() {
  const page = getTopicPage(PATH);
  if (!page) notFound();
  return <TopicTemplate page={page} pages={allTopicPages()} />;
}
