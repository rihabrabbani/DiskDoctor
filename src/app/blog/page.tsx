import { Metadata } from 'next';
import BlogPageClient from './BlogPageClient';
import { SITE_URL } from '@/lib/site';
import { isGoneTag } from '@/lib/gone';
import { bodyText, livePosts } from '@/lib/blog';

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
  return <BlogPageClient initialBlogs={blogs} />;
}
