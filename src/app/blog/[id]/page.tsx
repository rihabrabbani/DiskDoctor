import { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { blogPostSchema, breadcrumbSchema, faqSchema } from '@/lib/structuredData';
import BlogPostContent from './BlogPostContent';
import { bodyText, getLivePost, livePosts, relatedServiceBox, type BlogPost as Post } from '@/lib/blog';
import { renderMdx } from '@/lib/mdx';
import { SITE_URL } from '@/lib/site';

interface BlogPostProps {
  params: Promise<{ id: string }>;
}

// Posts are files (content/blog). A scheduled post is a 404 until its publishDate, then appears within
// 10 minutes without a deploy.
export const revalidate = 600;
export const dynamicParams = true;

export function generateStaticParams() {
  return livePosts().map((post) => ({ id: post.slug }));
}

/** The post in the shape the page template reads. */
function toBlog(post: Post) {
  return {
    id: post.legacyId || post.slug,
    slug: post.slug,
    title: post.title,
    faqs: post.faq.map((f) => ({ question: f.q, answer: f.a })),
    keyTakeaways: post.keyTakeaways,
    excerpt: post.excerpt || post.description,
    metaDescription: post.description,
    focusKeyword: post.focusKeyword || '',
    author: post.author,
    category: post.category || '',
    tags: post.tags,
    featuredImage: post.image || null,
    images: [] as string[],
    readingTime: post.readingTime || 0,
    wordCount: bodyText(post.body).split(' ').length,
    createdAt: post.publishDate,
    updatedAt: post.updated,
  };
}

async function getBlog(identifier: string) {
  const post = getLivePost(identifier);
  return post ? { post, blog: toBlog(post) } : null;
}

/** The body split at its H2s, each rendered from MDX on the server. */
async function renderSections(body: string) {
  const chunks = body.split(/\n(?=## )/);
  return Promise.all(
    chunks.map(async (chunk) => {
      const m = chunk.match(/^## (.*)\n/);
      const heading = m ? m[1].replace(/\\(.)/g, '$1').trim() : '';
      return { heading, node: await renderMdx(m ? chunk.slice(m[0].length) : chunk) };
    }),
  );
}

// Generate metadata server-side
export async function generateMetadata({ params }: BlogPostProps): Promise<Metadata> {
  const { id } = await params;
  const found = await getBlog(id);

  if (!found) {
    return {
      title: 'Blog Post Not Found',
      description: 'The requested blog post was not found. Browse our data recovery blog for expert tips and insights.',
    };
  }

  const { post, blog } = found;
  const seoTitle = post.metaTitle || post.title;
  const seoDescription = post.description;

  const keywords = [
    ...(blog.focusKeyword ? [blog.focusKeyword] : []),
    ...blog.tags,
    'data recovery',
    'hard drive recovery',
    'SSD recovery',
    'disk doctor',
  ].join(', ');

  const featuredImage = blog.featuredImage ? `${SITE_URL}${blog.featuredImage}` : 'https://www.diskdoctorsamerica.com/images/og-blog.jpg';
  const canonicalUrl = `https://www.diskdoctorsamerica.com/blog/${blog.slug}`;

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: keywords,
    authors: [{ name: blog.author }],
    creator: blog.author,
    publisher: "DiskDoctor Data Recovery",
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      type: 'article',
      url: canonicalUrl,
      siteName: 'DiskDoctor Data Recovery',
      locale: 'en_US',
      publishedTime: blog.createdAt,
      modifiedTime: blog.updatedAt,
      authors: [blog.author],
      tags: blog.tags,
      images: [{
        url: featuredImage,
        width: 1200,
        height: 630,
        alt: blog.title,
      }],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@diskdoctor',
      creator: '@diskdoctor',
      title: seoTitle,
      description: seoDescription,
      images: [featuredImage],
    },
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true, follow: true,
        'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1,
      },
    },
  };
}

// Server Component — blog content is in the initial HTML for crawlers
export default async function BlogPost({ params }: BlogPostProps) {
  const { id } = await params;
  const found = await getBlog(id);

  if (!found) {
    notFound();
  }
  const { post, blog } = found;

  // Old MongoDB UUID URL: send it to the slug URL.
  if (id !== post.slug) {
    permanentRedirect(`/blog/${post.slug}`);
  }

  const sections = await renderSections(post.body);

  // Breadcrumb data
  const breadcrumbData = [
    { name: 'Home', url: 'https://www.diskdoctorsamerica.com' },
    { name: 'Blog', url: 'https://www.diskdoctorsamerica.com/blog' },
    { name: blog.title, url: `https://www.diskdoctorsamerica.com/blog/${blog.slug}` }
  ];

  return (
    <>
      {/* BlogPosting Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(blogPostSchema(blog))
        }}
      />
      {/* Breadcrumb Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema(breadcrumbData))
        }}
      />
      {/* FAQ Structured Data (when FAQs exist) */}
      {blog.faqs?.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              faqSchema(
                blog.faqs
                  .filter((faq) => faq.question.trim() && faq.answer.trim())
                  .map((faq) => ({ question: faq.question.trim(), answer: faq.answer.trim() }))
              )
            )
          }}
        />
      )}
      <BlogPostContent blog={blog} sections={sections} relatedService={relatedServiceBox(post)} />
    </>
  );
}
