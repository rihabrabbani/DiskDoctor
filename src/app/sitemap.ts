import { MetadataRoute } from 'next'
import { allServices } from '@/data/allServices'
import { coreServicePages, dataRecoveryCost, freePickupAndReturn, mailInDataRecovery } from '@/data/corePages'
import { livePosts } from '@/lib/blog'
import { allTopicPages } from '@/lib/content'
import { GONE_SERVICE_IDS } from '@/lib/gone'
import { NOINDEX_SERVICE_IDS } from '@/lib/noindex'
import { locations } from '@/data/locations'
import pageDates from '@/data/pageDates.json'

// SEO v7, V3: a post that goes live on its scheduledAt date shows here within ~20 minutes, without a
// deploy (10-minute regeneration, and next.config.ts caches /sitemap.xml at the CDN for 10 minutes).
export const revalidate = 600

// <lastmod> is the date the page's own content last changed: src/data/pageDates.json (from git history:
// run `node scripts/page-dates.mjs` before committing a content change), and each blog post's own
// `updated` date. A page with no known date gets no <lastmod> rather than the build time.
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
      url: `${baseUrl}${freePickupAndReturn.path}`,
      lastModified: pageDate(freePickupAndReturn.path),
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

  // Blog posts: content/blog files whose publishDate has passed. <lastmod> is the post's own `updated`.
  const blogPages = livePosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updated),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  // R1.7 content pages (problem, brand, guide, state hub): only those with a file. <lastmod> is the file's
  // `updated` when it has one.
  const topicPages = allTopicPages().map((page) => ({
    url: `${baseUrl}${page.url}`,
    lastModified: page.updated ? new Date(page.updated) : undefined,
    changeFrequency: 'monthly' as const,
    priority: page.type === 'guide' ? 0.7 : 0.8,
  }))

  // /blog changes when a post goes live or is edited: its date is the newest post date.
  const postTimes = blogPages.map((entry) => new Date(entry.lastModified || NaN).getTime())
  const newestPost = Math.max(...postTimes.filter((t) => !Number.isNaN(t)))
  const blogIndex = staticPages.find((entry) => entry.url === `${baseUrl}/blog`)
  if (blogIndex && Number.isFinite(newestPost)) blogIndex.lastModified = new Date(newestPost).toISOString()

  const merged = [...staticPages, ...servicePages, ...locationPages, ...topicPages, ...blogPages]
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
