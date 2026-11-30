import { MetadataRoute } from 'next'
import { allServices } from '@/data/allServices'
import { coreServicePages, dataRecoveryCost, mailInDataRecovery } from '@/data/corePages'
import { liveStaticBlogPosts, staticBlogPosts } from '@/data/staticBlogPosts'
import { currentBlogSlug } from '@/data/blogSlugs'
import { GONE_BLOG_SLUGS, GONE_SERVICE_IDS } from '@/lib/gone'
import { NOINDEX_SERVICE_IDS } from '@/lib/noindex'
import { locations } from '@/data/locations'
import clientPromise, { DB_NAME, COLLECTION_NAME } from '@/lib/mongodb'
import { blogModifiedAt } from '@/data/blogEdits'
import pageDates from '@/data/pageDates.json'

// SEO v7, V3: a post that goes live on its scheduledAt date shows here within ~20 minutes, without a
// deploy (10-minute regeneration, and next.config.ts caches /sitemap.xml at the CDN for 10 minutes).
export const revalidate = 600

// <lastmod> is the date the page's own content last changed: src/data/pageDates.json (from git history:
// run `node scripts/page-dates.mjs` before committing a content change), and each blog post's own
// dateModified. A page with no known date gets no <lastmod> rather than the build time.
const PAGE_DATES: Record<string, string> = pageDates
const pageDate = (path: string): string | undefined => PAGE_DATES[path]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://www.diskdoctorsamerica.com'

  const normalizeUrl = (url: string) => {
    if (url === baseUrl || url === `${baseUrl}/`) return `${baseUrl}/`
    return url.endsWith('/') ? url.slice(0, -1) : url
  }

  // Static pages
  const staticPages = [
    {
      url: `${baseUrl}/`,
      lastModified: pageDate('/'),
      changeFrequency: 'weekly' as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: pageDate('/about'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: pageDate('/privacy'),
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: pageDate('/terms'),
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: pageDate('/blog'),
      changeFrequency: 'daily' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/locations`,
      lastModified: pageDate('/locations'),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}${dataRecoveryCost.path}`,
      lastModified: pageDate(dataRecoveryCost.path),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}${mailInDataRecovery.path}`,
      lastModified: pageDate(mailInDataRecovery.path),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: pageDate('/services'),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: pageDate('/contact'),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
  ]

  // Service pages
  const serviceIds = new Set(
    [...coreServicePages.map((page) => page.id), ...allServices.map((service) => service.id)].filter(
      (id) => !GONE_SERVICE_IDS.includes(id) && !NOINDEX_SERVICE_IDS.includes(id),
    ),
  )
  const servicePages = Array.from(serviceIds, (id) => ({
    url: `${baseUrl}/services/${id}`,
    lastModified: pageDate(`/services/${id}`),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }))

  // Location pages
  const locationPages = locations.map((location) => ({
    url: `${baseUrl}/${location.slug}`,
    lastModified: pageDate(`/${location.slug}`),
    changeFrequency: 'monthly' as const,
    priority: location.isHeadOffice ? 0.9 : 0.8,
  }))

  // Blog pages (only published, using slugs)
  let blogPages: MetadataRoute.Sitemap = []
  try {
    const client = await clientPromise
    const db = client.db(DB_NAME)
    const blogsCollection = db.collection(COLLECTION_NAME)

    const blogs = await blogsCollection
      .find({ status: 'published' })
      .sort({ createdAt: -1 })
      .toArray()

    const staticSlugs = new Set(staticBlogPosts.map((b) => b.slug))
    blogPages = blogs
      .filter((blog: any) => Boolean(blog?.slug || blog?.id))
      .filter((blog: any) => !staticSlugs.has(blog.slug || blog.id))
      .filter((blog: any) => !GONE_BLOG_SLUGS.includes(currentBlogSlug(blog.slug || blog.id)))
      .map((blog: any) => {
        const slug = currentBlogSlug(blog.slug || blog.id)
        // Same date as the post's dateModified (blog post schema), including code-side edits.
        const parsedDate = new Date(blogModifiedAt(slug, blog.updatedAt || blog.createdAt) || NaN)

        return {
          url: `${baseUrl}/blog/${slug}`,
          lastModified: Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate,
          changeFrequency: 'monthly' as const,
          priority: 0.7,
        }
      })
  } catch (error) {
    console.error('Error fetching blogs for sitemap:', error)
  }

  const staticBlogPages = liveStaticBlogPosts().map((blog) => ({
    url: `${baseUrl}/blog/${blog.slug}`,
    lastModified: new Date(blog.updatedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  // /blog changes when a post goes live or is edited: its date is the newest post date.
  const postTimes = [...staticBlogPages, ...blogPages].map((entry) => new Date(entry.lastModified || NaN).getTime())
  const newestPost = Math.max(...postTimes.filter((t) => !Number.isNaN(t)))
  const blogIndex = staticPages.find((entry) => entry.url === `${baseUrl}/blog`)
  if (blogIndex && Number.isFinite(newestPost)) blogIndex.lastModified = new Date(newestPost).toISOString()

  const merged = [...staticPages, ...servicePages, ...locationPages, ...staticBlogPages, ...blogPages]
  const deduped = new Map<string, MetadataRoute.Sitemap[number]>()

  for (const entry of merged) {
    const normalized = normalizeUrl(entry.url)
    const existing = deduped.get(normalized)

    if (!existing) {
      deduped.set(normalized, { ...entry, url: normalized })
      continue
    }

    // Keep the latest lastModified if duplicates occur
    const existingTime = new Date(existing.lastModified || 0).getTime()
    const currentTime = new Date(entry.lastModified || 0).getTime()
    if (currentTime >= existingTime) {
      deduped.set(normalized, { ...entry, url: normalized })
    }
  }

  return Array.from(deduped.values())
}
