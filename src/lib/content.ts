// R1.7 (+ R1-D2): content pages from MDX files in SEO OPS's schema (docs/rebuild/content/SCHEMA.md).
// One file per page, folder = page type, file name = last URL segment:
//
//   content/problem/<problem>.mdx  url: /services/<service>/<problem>
//   content/brand/<brand>.mdx      url: /brands/<brand>
//   content/guide/<slug>.mdx       url: /guides/<slug>
//   content/hub/<slug>.mdx         url: /data-recovery-maryland | /data-recovery-virginia
//
// (content/service/ — new or upgraded /services/<slug> pages — is R2 and not read yet.)
// Only URLs with a file exist: every other slug is a 404 and nothing goes in the sitemap until its file
// does. Files are checked when read, so a bad file fails the build with its name: missing fields, a URL
// that doesn't match the folder/file name, an unknown review/photo, prices, and the Virginia rule
// (region: va → Tysons reviews only, no lab photo, no lab/Columbia/Maryland, and a URL the header can tell
// is Virginia). content/_fixtures/ holds one example per type, used only by /dev/ui.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import reviewsData from '@/lp/trust/reviews.json';
import { LAB_PHOTOS, type LabPhotoCode } from '@/data/labPhotos';
import { isVirginiaPath } from '@/lib/site';

// R2.2: 'service' (content/service/<slug>.mdx → /services/<slug>, topic template instead of allServices data).
export const CONTENT_TYPES = ['problem', 'brand', 'guide', 'hub', 'service'] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];
export type Region = 'md' | 'va' | 'shared';

export interface TopicFaq {
  q: string;
  a: string;
}

export interface RealQuestion {
  title: string;
  subreddit?: string;
  /** The box is hidden while this is null. */
  url: string | null;
}

export interface TopicPage {
  type: ContentType;
  /** URL path, e.g. /services/hard-drive-recovery/clicking */
  url: string;
  /** Breadcrumb parent (and the "up" link). */
  parent?: string;
  region: Region;
  status: 'new' | 'upgrade';
  metaTitle: string;
  description: string;
  h1: string;
  /** 2–3 sentence direct answer under the H1. */
  answer: string;
  /** Google review id from src/lp/trust/reviews.json (C* Columbia, T* Tysons). */
  review?: string;
  reviewAlt?: string;
  /** Hero photo code from src/data/labPhotos.ts. */
  photo?: LabPhotoCode;
  schema: 'Service' | 'Article';
  updated?: string;
  faq: TopicFaq[];
  related: string[];
  realQuestion?: RealQuestion;
  /** Old URLs that 301 here once the page ships (src/data/redirects.ts). */
  redirectsFrom: string[];
  body: string;
}

const ROOT = path.join(process.cwd(), 'content');
const TRUST_REVIEWS = reviewsData as { id: string; profile: string }[];
const HUB_URLS = ['/data-recovery-maryland', '/data-recovery-virginia'];
/** Words a Virginia page may never contain (never the Columbia lab, a lab in Virginia, or where recovery happens). */
const VA_BANNED = /\b(columbia|maryland|lab|laboratory|labs|cleanroom)\b|\bMD\b/i;

function fail(file: string, msg: string): never {
  throw new Error(`${path.relative(process.cwd(), file)}: ${msg}`);
}

/** 'columbia' | 'tysons' for a landing-page review id, null when unknown. */
export function reviewProfile(id: string): 'columbia' | 'tysons' | null {
  const r = TRUST_REVIEWS.find((x) => x.id === id);
  return r ? (r.profile === 'tysons' ? 'tysons' : 'columbia') : null;
}

const URL_PATTERN: Record<ContentType, RegExp> = {
  problem: /^\/services\/[a-z0-9-]+\/([a-z0-9-]+)$/,
  brand: /^\/brands\/([a-z0-9-]+)$/,
  guide: /^\/guides\/([a-z0-9-]+)$/,
  hub: /^\/(data-recovery-(?:maryland|virginia))$/,
  service: /^\/services\/([a-z0-9-]+)$/,
};

export function parseTopicFile(file: string, type: ContentType, { fixture = false } = {}): TopicPage {
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  if (data.updated instanceof Date) data.updated = data.updated.toISOString().slice(0, 10);
  const str = (key: string, required = false): string | undefined => {
    const v = data[key];
    if (v === undefined || v === null || v === '') {
      if (required) fail(file, `missing "${key}"`);
      return undefined;
    }
    if (typeof v !== 'string') fail(file, `"${key}" must be a string`);
    return v;
  };
  const list = (key: string): string[] => {
    const v = data[key] ?? [];
    if (!Array.isArray(v) || v.some((x) => typeof x !== 'string')) fail(file, `"${key}" must be a list of strings`);
    return v;
  };

  if (str('type', true) !== type) fail(file, `"type" must be ${type} (the folder)`);
  const url = str('url', true)!;
  const m = url.match(URL_PATTERN[type]);
  if (!m) fail(file, `"url" ${url} is not a ${type} URL`);
  if (!fixture && m[1] !== path.basename(file, '.mdx')) fail(file, `file name must be the last URL segment (${m[1]}.mdx)`);

  const region = str('region', true) as Region;
  if (!['md', 'va', 'shared'].includes(region)) fail(file, '"region" must be md, va or shared');
  if (type === 'hub' && (url === '/data-recovery-virginia') !== (region === 'va')) fail(file, 'the Virginia hub is region va, the Maryland hub md');

  const status = (str('status') ?? 'new') as TopicPage['status'];
  if (!['new', 'upgrade'].includes(status)) fail(file, '"status" must be new or upgrade');
  const schema = (str('schema') ?? (type === 'guide' ? 'Article' : 'Service')) as TopicPage['schema'];
  if (!['Service', 'Article'].includes(schema)) fail(file, '"schema" must be Service or Article');

  const faq = (data.faq ?? []) as TopicFaq[];
  if (!Array.isArray(faq) || faq.some((f) => typeof f?.q !== 'string' || typeof f?.a !== 'string')) fail(file, '"faq" must be a list of { q, a }');

  // Reviews: ids from the landing pages' reviews.json. Virginia rule, enforced: Tysons reviews only.
  const review = str('review');
  const reviewAlt = str('reviewAlt');
  for (const id of [review, reviewAlt]) {
    if (!id) continue;
    const profile = reviewProfile(id);
    if (!profile) fail(file, `unknown review "${id}" (src/lp/trust/reviews.json)`);
    if (region === 'va' && profile !== 'tysons') fail(file, `review "${id}" is a Columbia review on a Virginia page`);
  }

  const photo = str('photo') as LabPhotoCode | undefined;
  if (photo && !(photo in LAB_PHOTOS)) fail(file, `unknown photo "${photo}" (src/data/labPhotos.ts)`);
  if (photo && region === 'va' && photo !== 'P24') fail(file, 'Virginia pages never show a lab photo (only P24, the Tysons office)');

  let realQuestion: RealQuestion | undefined;
  if (data.realQuestion) {
    const rq = data.realQuestion as Partial<RealQuestion>;
    if (typeof rq.title !== 'string') fail(file, '"realQuestion.title" must be a string');
    realQuestion = {
      title: rq.title,
      subreddit: typeof rq.subreddit === 'string' ? rq.subreddit : undefined,
      url: typeof rq.url === 'string' && rq.url ? rq.url : null,
    };
  }

  const related = list('related');
  const redirectsFrom = list('redirectsFrom');
  if ([...related, ...redirectsFrom].some((r) => !r.startsWith('/'))) fail(file, '"related" and "redirectsFrom" must be site paths');
  const parent = str('parent');
  if (parent && !parent.startsWith('/')) fail(file, '"parent" must be a site path');

  const page: TopicPage = {
    type,
    url,
    parent,
    region,
    status,
    metaTitle: str('metaTitle', true)!,
    description: str('description', true)!,
    h1: str('h1', true)!,
    answer: str('answer', true)!,
    review,
    reviewAlt,
    photo,
    schema,
    updated: str('updated'),
    faq,
    related,
    realQuestion,
    redirectsFrom,
    body: content.trim(),
  };

  // No prices anywhere.
  if (/\$\s?\d/.test(JSON.stringify(page))) fail(file, 'contains a price (content rules)');
  if (region === 'va') {
    if (!isVirginiaPath(url)) fail(file, `region va needs a Virginia URL ending in "-va" (got ${url}): the header and footer switch by URL`);
    const text = JSON.stringify({ ...page, url: '', related: [], parent: '', redirectsFrom: [] });
    const hit = text.match(VA_BANNED);
    if (hit) fail(file, `Virginia page mentions "${hit[0]}" (Virginia rule)`);
  }
  return page;
}

let cache: TopicPage[] | null = null;

/** Every public content page (fixtures and content/service excluded). */
export function allTopicPages(): TopicPage[] {
  if (cache && process.env.NODE_ENV === 'production') return cache;
  const pages: TopicPage[] = [];
  for (const type of CONTENT_TYPES) {
    const dir = path.join(ROOT, type);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.mdx'))) pages.push(parseTopicFile(path.join(dir, f), type));
  }
  const seen = new Set<string>();
  for (const p of pages) {
    if (seen.has(p.url)) throw new Error(`content: two files claim ${p.url}`);
    seen.add(p.url);
  }
  cache = pages;
  return pages;
}

export const topicPagesOfType = (type: ContentType) => allTopicPages().filter((p) => p.type === type);
export const getTopicPage = (url: string) => allTopicPages().find((p) => p.url === url) ?? null;
export const isHubUrl = (url: string) => HUB_URLS.includes(url);

/** The example file for a type (content/_fixtures/<type>.mdx), for /dev/ui only. */
export const fixture = (type: ContentType) => parseTopicFile(path.join(ROOT, '_fixtures', `${type}.mdx`), type, { fixture: true });
