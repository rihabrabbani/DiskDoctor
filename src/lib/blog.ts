// Blog posts live in content/blog/<slug>.mdx (R1.2: exported once from MongoDB and the old code-side posts).
// The file name is the URL slug. Frontmatter is checked when the files are read: a bad file fails the build.
//
// Scheduling: a post whose publishDate is in the future is not listed, not in the sitemap or llms.txt,
// and /blog/<slug> is a 404 until that moment. /blog, /blog/[id], sitemap.ts and llms.txt revalidate
// every 600 s, so the post appears within ~10 minutes of its publishDate without a deploy.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { GONE_BLOG_SLUGS } from '@/lib/gone';
import { redirectedPaths } from '@/data/redirects';

export type BlogFaq = { q: string; a: string };

export interface BlogPost {
  slug: string;
  title: string;
  /** <title> when it differs from the H1. */
  metaTitle?: string;
  /** Meta description, as served. */
  description: string;
  /** Listing card text when it differs from the description. */
  excerpt?: string;
  /** ISO 8601 with time zone. The post goes live at this moment. */
  publishDate: string;
  updated: string;
  author: string;
  /** Goes first in the meta keywords. */
  focusKeyword?: string;
  category?: string;
  tags: string[];
  /** Service page the "Related service" box links to, e.g. /services/hard-drive-recovery. */
  relatedService?: string;
  readingTime?: number;
  image?: string;
  imageAlt?: string;
  /** The old MongoDB UUID: /blog/<uuid> redirects to /blog/<slug>. */
  legacyId?: string;
  keyTakeaways: string[];
  faq: BlogFaq[];
  /** MDX body. */
  body: string;
}

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog');
const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

function fail(file: string, msg: string): never {
  throw new Error(`content/blog/${file}: ${msg}`);
}

const str = (file: string, data: Record<string, unknown>, key: string, required = false) => {
  const v = data[key];
  if (v === undefined || v === null || v === '') {
    if (required) fail(file, `missing "${key}"`);
    return undefined;
  }
  if (typeof v !== 'string') fail(file, `"${key}" must be a string`);
  return v;
};

function parse(file: string): BlogPost {
  const { data, content } = matter(fs.readFileSync(path.join(BLOG_DIR, file), 'utf8'));
  const slug = file.replace(/\.mdx$/, '');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail(file, 'file name must be a lowercase slug');
  // gray-matter turns unquoted YAML timestamps into Date objects; keep them as written.
  for (const key of ['publishDate', 'updated']) if (data[key] instanceof Date) data[key] = data[key].toISOString();
  const publishDate = str(file, data, 'publishDate', true)!;
  const updated = str(file, data, 'updated') ?? publishDate;
  for (const [key, v] of [['publishDate', publishDate], ['updated', updated]] as const) {
    if (!ISO_WITH_ZONE.test(v) || Number.isNaN(Date.parse(v))) fail(file, `"${key}" must be ISO 8601 with a time zone`);
  }
  const list = (key: string) => {
    const v = data[key] ?? [];
    if (!Array.isArray(v) || v.some((x) => typeof x !== 'string')) fail(file, `"${key}" must be a list of strings`);
    return v as string[];
  };
  const faq = (data.faq ?? []) as BlogFaq[];
  if (!Array.isArray(faq) || faq.some((f) => typeof f?.q !== 'string' || typeof f?.a !== 'string')) {
    fail(file, '"faq" must be a list of { q, a }');
  }
  const relatedService = str(file, data, 'relatedService');
  if (relatedService && !relatedService.startsWith('/services/')) fail(file, '"relatedService" must be a /services/ path');
  const image = str(file, data, 'image');
  const imageAlt = str(file, data, 'imageAlt');
  if (image && !imageAlt) fail(file, '"image" needs "imageAlt"');
  if (data.readingTime !== undefined && typeof data.readingTime !== 'number') fail(file, '"readingTime" must be a number');
  return {
    slug,
    title: str(file, data, 'title', true)!,
    metaTitle: str(file, data, 'metaTitle'),
    description: str(file, data, 'description', true)!,
    excerpt: str(file, data, 'excerpt'),
    publishDate,
    updated,
    author: str(file, data, 'author') ?? 'DiskDoctor Team',
    focusKeyword: str(file, data, 'focusKeyword'),
    category: str(file, data, 'category'),
    tags: list('tags'),
    relatedService,
    readingTime: data.readingTime as number | undefined,
    image,
    imageAlt,
    legacyId: str(file, data, 'legacyId'),
    keyTakeaways: list('keyTakeaways'),
    faq,
    body: content.trim(),
  };
}

let cache: BlogPost[] | null = null;

/** Every post file, scheduled ones included, newest first. */
export function allPosts(): BlogPost[] {
  if (cache && process.env.NODE_ENV === 'production') return cache;
  const files = fs.existsSync(BLOG_DIR) ? fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.mdx')) : [];
  cache = files
    .map(parse)
    .filter((p) => !GONE_BLOG_SLUGS.includes(p.slug))
    .sort((a, b) => Date.parse(b.publishDate) - Date.parse(a.publishDate));
  return cache;
}

export const isLive = (post: BlogPost, now = Date.now()) => Date.parse(post.publishDate) <= now;

/**
 * Posts whose publishDate has passed, newest first. A post that an active redirect (src/data/redirects.ts)
 * sends elsewhere is left out of the listing, the sitemap and llms.txt.
 */
export const livePosts = (now = Date.now()) => {
  const redirected = redirectedPaths();
  return allPosts().filter((p) => isLive(p, now) && !redirected.has(`/blog/${p.slug}`));
};

/** A live post by slug, or by its old MongoDB id (the caller redirects those to the slug). */
export function getLivePost(slugOrId: string, now = Date.now()) {
  const post = allPosts().find((p) => p.slug === slugOrId || p.legacyId === slugOrId);
  return post && isLive(post, now) ? post : null;
}

/** Plain text of an MDX body (for search and word counts; not for display). */
export const bodyText = (body: string) =>
  body
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|\\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** The "Related service" box under a post, keyed by its frontmatter relatedService. */
export const RELATED_SERVICE_BOX: Record<string, { label: string; description: string }> = {
  '/services/raid-recovery': {
    label: 'RAID data recovery',
    description: 'Failed rebuilds, dead members and controller failures, recovered from clones in our Columbia, MD lab.',
  },
  '/services/nas-recovery': {
    label: 'NAS data recovery',
    description: 'Crashed volumes and failed rebuilds on Synology, QNAP and TrueNAS units.',
  },
  '/services/ssd-recovery': { label: 'SSD and NVMe data recovery', description: 'Failed, locked and undetected SATA and NVMe SSDs.' },
  '/services/server-recovery': {
    label: 'Server and virtual machine recovery',
    description: 'Business servers, RAID arrays and VMware or Hyper-V virtual machines.',
  },
  '/services/hard-drive-recovery': {
    label: 'Hard drive data recovery',
    description:
      'Clicking, beeping, undetected and dropped drives, in our ISO 9001 certified lab, with clean-room work when the heads fail.',
  },
};

export function relatedServiceBox(post: BlogPost) {
  const href = post.relatedService;
  const box = href ? RELATED_SERVICE_BOX[href] : undefined;
  return href && box ? { href, ...box } : null;
}
