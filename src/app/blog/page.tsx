import { Metadata } from 'next';
import BlogPageClient from './BlogPageClient';
import { SITE_URL } from '@/lib/site';
import { isGoneTag } from '@/lib/gone';
import { bodyText, livePosts } from '@/lib/blog';
import PageShell from '@/components/ui/PageShell';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import CtaBand from '@/components/ui/CtaBand';
import './blog.css';

export const metadata: Metadata = {
  title: 'Data Recovery Blog',
  description:
    'Hard drive, SSD and RAID recovery notes from our Columbia, MD lab: what failed, what to do first, and when to stop. Practical steps, not slogans.',
  alternates: { canonical: `${SITE_URL}/blog` },
};

// Posts come from content/blog. A scheduled post shows up here within 10 minutes of its publishDate.
export const revalidate = 600;

export default function BlogPage() {
  const blogs = livePosts().map((post) => ({
    id: post.slug,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt || post.description,
    // Removed work (phone, SD card, USB stick) never shows as a tag.
    tags: post.tags.filter((tag) => !isGoneTag(tag)),
    category: post.category,
    readingTime: post.readingTime,
    image: post.image ? { url: post.image, alt: post.imageAlt || post.title, width: 2000, height: 1333 } : null,
    createdAt: post.publishDate,
    updatedAt: post.updated,
    searchText: `${post.title} ${bodyText(post.body)}`.toLowerCase(),
  }));
  return (
    <PageShell>
      <PageHero
        crumbs={[{ name: 'Blog', href: '/blog' }]}
        title="Data Recovery Blog"
        intro="Expert insights, recovery tips, and industry updates from our data recovery specialists."
      />
      <Section flush>
        <BlogPageClient initialBlogs={blogs} />
      </Section>
      <CtaBand title="Book a free evaluation" text="Stop using the failed drive, SSD, or RAID. Power it down and tell us what happened." />
    </PageShell>
  );
}
