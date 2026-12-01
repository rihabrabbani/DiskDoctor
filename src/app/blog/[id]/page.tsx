import { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { blogPostSchema, breadcrumbSchema, faqSchema } from '@/lib/structuredData';
import { Fragment } from 'react';
import Link from 'next/link';
import ShareButton from './ShareButton';
import PageShell from '@/components/ui/PageShell';
import { Container } from '@/components/ui/Section';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import PhotoFigure from '@/components/ui/PhotoFigure';
import Faq from '@/components/ui/Faq';
import Callout from '@/components/ui/Callout';
import CtaBand from '@/components/ui/CtaBand';
import Button from '@/components/ui/Button';
import Icon from '@/components/ui/Icon';
import { PHONE_TEL } from '@/lib/site';
import '../blog.css';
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

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

// The two in-article boxes the old template showed. R1.6: the "95% success rate" claim is removed from the
// first (content rules); the rest of their copy is unchanged.
function ArticleCta() {
  return (
    <aside className="dd-post-cta" data-track-position="cta_band">
      <p className="dd-eyebrow">24/7: (410) 937-7332</p>
      <h3 className="dd-h3">Need Professional Data Recovery?</h3>
      <p>
        Don&apos;t risk permanent data loss. Our ISO 9001 certified lab recovers critical data from failed{' '}
        <Link href="/services/hard-drive-recovery">hard drives</Link>, <Link href="/services/ssd-recovery">SSDs</Link> and{' '}
        <Link href="/services/raid-recovery">RAID arrays</Link>.
      </p>
      <div className="dd-actions">
        <Button href="/contact">Get a Free Evaluation</Button>
        <Button href={PHONE_TEL} variant="outline" icon="phone">
          (410) 937-7332
        </Button>
      </div>
    </aside>
  );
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
  const related = relatedServiceBox(post);
  const midPoint = Math.floor(sections.length / 2);
  const faqs = blog.faqs.filter((faq) => faq.question.trim() && faq.answer.trim());

  // Breadcrumb data
  const breadcrumbData = [
    { name: 'Home', url: 'https://www.diskdoctorsamerica.com' },
    { name: 'Blog', url: 'https://www.diskdoctorsamerica.com/blog' },
    { name: blog.title, url: `https://www.diskdoctorsamerica.com/blog/${blog.slug}` },
  ];

  return (
    <PageShell>
      {/* BlogPosting Structured Data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostSchema(blog)) }} />
      {/* Breadcrumb Structured Data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbData)) }} />
      {/* FAQ Structured Data (when FAQs exist) */}
      {faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqSchema(faqs.map((faq) => ({ question: faq.question.trim(), answer: faq.answer.trim() })))),
          }}
        />
      )}

      <article>
        <header className="dd-hero dd-post-hero" data-track-position="hero">
          <Container narrow>
            <Breadcrumbs schema={false} items={[{ name: 'Blog', href: '/blog' }, { name: blog.title, href: `/blog/${blog.slug}` }]} />
            {blog.tags.length > 0 && (
              <ul className="dd-tags">
                {blog.tags.map((tag) => (
                  <li key={tag} className="dd-tag">
                    {tag}
                  </li>
                ))}
              </ul>
            )}
            <h1 className="dd-h1 dd-post-title">{blog.title}</h1>
            <p className="dd-post-meta">
              {blog.author && <span>{blog.author}</span>}
              <time dateTime={blog.createdAt}>{formatDate(blog.createdAt)}</time>
              {blog.readingTime > 0 && <span>{blog.readingTime} min read</span>}
              {blog.category && <span>{blog.category}</span>}
            </p>
          </Container>
          {post.image && (
            <Container>
              <div className="dd-post-image">
                <PhotoFigure src={post.image} alt={post.imageAlt} caption={false} sizes="(min-width: 1248px) 1200px, 100vw" aspect="16 / 8" priority />
              </div>
            </Container>
          )}
        </header>

        <div className="dd-section is-flush">
          <Container narrow>
            <Link href="/blog" className="dd-link dd-post-back">
              <span aria-hidden="true">←</span> Back to Blog
            </Link>

            {blog.keyTakeaways.length > 0 && (
              <div className="dd-post-takeaways">
                <h3 className="dd-h4">Key Takeaways</h3>
                <ul className="dd-ticks">
                  {blog.keyTakeaways.map((pt) => (
                    <li key={pt}>
                      <Icon name="check" size={18} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="dd-prose dd-post-body">
              {sections.map((section, index) => (
                <Fragment key={index}>
                  {section.heading && <h2>{section.heading}</h2>}
                  {section.node}
                  {index === midPoint && <ArticleCta />}
                </Fragment>
              ))}
            </div>

            <div className="mt-12">
              <Callout title="Critical Data Emergency?" headingLevel={3}>
                Time is critical. Stop using your damaged device immediately to prevent further logical or physical destruction.
                Our 24/7 emergency line is <a href={PHONE_TEL}>(410) 937-7332</a>.
                {' '}
                <Link href="/contact">Request Emergency Assist</Link>
              </Callout>
            </div>

            {related && (
              <aside className="dd-post-related">
                <p className="dd-eyebrow">Related service</p>
                <Link href={related.href} className="dd-h3">
                  {related.label} <span aria-hidden="true">→</span>
                </Link>
                <p className="dd-muted mt-2">{related.description}</p>
              </aside>
            )}
          </Container>
        </div>

        {faqs.length > 0 && (
          <section className="dd-section is-grey">
            <Container narrow>
              <h2 className="dd-h2 mb-8">Frequently Asked Questions</h2>
              <Faq items={faqs.map((faq) => ({ question: faq.question, answer: faq.answer }))} />
            </Container>
          </section>
        )}

        <footer className="dd-section">
          <Container narrow>
            <div className="dd-post-share">
              <div>
                <h3 className="dd-h4">Found this helpful?</h3>
                <p className="dd-muted mt-1">Share this article with others who might benefit from it.</p>
              </div>
              <div className="dd-actions">
                <ShareButton title={blog.title} />
                <Button href="/blog" variant="outline">
                  More Articles
                </Button>
              </div>
            </div>
          </Container>
        </footer>
      </article>

      <CtaBand title="Get a free quote" text="Stop using the failed drive, SSD, or RAID. Power it down and tell us what happened." />
    </PageShell>
  );
}
