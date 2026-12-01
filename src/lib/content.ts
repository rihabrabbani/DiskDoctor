// R1.7: typed content for the new page types. One MDX file (YAML frontmatter + MDX body) per page:
//
//   content/problems/<service>/<problem>.mdx  → /services/<service>/<problem>   (e.g. hard-drive-recovery/clicking)
//   content/brands/<brand>.mdx                → /brands/<brand>
//   content/guides/<slug>.mdx                 → /guides/<slug>
//   content/states/maryland.mdx | virginia.mdx → /data-recovery-maryland | /data-recovery-virginia
//
// Only slugs with a file exist: every other slug is a 404, and nothing goes in the sitemap until its file
// does. Files are checked when read, so a bad file (unknown review, Virginia rule breach, missing field)
// fails the build with the file name. content/_fixtures/ holds one example per type, used only by /dev/ui.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { reviewCases, type ReviewCaseId } from '@/data/reviewCases';
import { testimonials } from '@/data/testimonials';
import reviewsData from '@/lp/trust/reviews.json';
import type { LabPhotoCode } from '@/data/labPhotos';
import { LAB_PHOTOS } from '@/data/labPhotos';
import { DIAGRAMS, type DiagramId } from '@/components/diagrams';
import { isVirginiaPath } from '@/lib/site';

export type ContentType = 'problem' | 'brand' | 'guide' | 'state';
export type Region = 'md' | 'va' | 'shared';

export interface TopicFaq {
  q: string;
  a: string;
}

export interface TopicPage {
  type: ContentType;
  /** URL path, e.g. /services/hard-drive-recovery/clicking */
  path: string;
  slug: string;
  /** Problem pages: the parent service id (folder name). */
  service?: string;
  /** H1 = the search query. */
  title: string;
  metaTitle?: string;
  description: string;
  /** md | va | shared. va (and the Virginia state hub) follows the Virginia rule. */
  region: Region;
  /** 2–3 sentence direct answer under the H1. */
  answer: string;
  /**
   * One verbatim review by id: R1–R6 (reviewCases.ts), testimonial-<n> (testimonials.ts), or a Google review
   * id from the landing pages' reviews.json (C… Columbia, T… Tysons). Virginia pages: Tysons reviews only.
   */
  review?: string;
  /** "Stop using the drive" callout: heading and bullet points. */
  stopHeading?: string;
  stop: string[];
  /** H2 above the MDX body ("What's happening to the drive"). */
  bodyHeading?: string;
  /** H2 above the process steps. */
  processHeading?: string;
  processIntro?: string;
  /** H2 above the cost factors. No prices, ever. */
  costHeading?: string;
  costFactors: string[];
  faq: TopicFaq[];
  /** An inline SVG from src/components/diagrams. */
  diagram?: DiagramId;
  diagramCaption?: string;
  /** Lab photo for the hero (never on Virginia pages). */
  photo?: LabPhotoCode;
  /** Pages to link across to (site paths). The parent link is automatic. */
  related: string[];
  /** Article date for guides (ISO 8601 with time zone). */
  publishDate?: string;
  updated?: string;
  body: string;
}

const ROOT = path.join(process.cwd(), 'content');
const FIXTURES = path.join(ROOT, '_fixtures');
const TRUST_REVIEWS = reviewsData as { id: string; profile: string }[];

const STATE_PATHS: Record<string, string> = { maryland: '/data-recovery-maryland', virginia: '/data-recovery-virginia' };

/** Words a Virginia page may never contain (brief: never the Columbia lab, a lab in Virginia, or where recovery happens). */
const VA_BANNED = /\b(columbia|maryland|lab|laboratory|labs)\b|\bMD\b/i;

function fail(file: string, msg: string): never {
  throw new Error(`${path.relative(process.cwd(), file)}: ${msg}`);
}

/** Which profile a review id belongs to, or null when the id is unknown. */
export function reviewProfile(id: string): 'columbia' | 'tysons' | null {
  if (id in reviewCases) return 'columbia';
  if (/^testimonial-\d+$/.test(id)) return testimonials.some((t) => `testimonial-${t.id}` === id) ? 'columbia' : null;
  const r = TRUST_REVIEWS.find((x) => x.id === id);
  return r ? (r.profile === 'tysons' ? 'tysons' : 'columbia') : null;
}

export const isReviewCaseId = (id: string): id is ReviewCaseId => id in reviewCases;

function parse(file: string, type: ContentType, slug: string, service?: string): TopicPage {
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  for (const key of ['publishDate', 'updated']) if (data[key] instanceof Date) data[key] = data[key].toISOString();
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
  const region = (str('region') ?? (type === 'state' ? (slug === 'virginia' ? 'va' : 'md') : undefined)) as Region | undefined;
  if (!region || !['md', 'va', 'shared'].includes(region)) fail(file, '"region" must be md, va or shared');
  if (type === 'state' && !STATE_PATHS[slug]) fail(file, 'state files are maryland.mdx or virginia.mdx');
  if (type === 'state' && (slug === 'virginia') !== (region === 'va')) fail(file, 'the Virginia hub is region va, the Maryland hub md');

  const faq = (data.faq ?? []) as TopicFaq[];
  if (!Array.isArray(faq) || faq.some((f) => typeof f?.q !== 'string' || typeof f?.a !== 'string')) fail(file, '"faq" must be a list of { q, a }');

  const review = str('review');
  if (review) {
    const profile = reviewProfile(review);
    if (!profile) fail(file, `unknown review "${review}"`);
    // Virginia rule, enforced: Virginia pages may only show Tysons reviews.
    if (region === 'va' && profile !== 'tysons') fail(file, `review "${review}" is not a Tysons review (Virginia page)`);
    if (region !== 'va' && profile === 'tysons' && type !== 'state') {
      // A Tysons review on a Maryland page is allowed by the rule but almost always a mistake.
      fail(file, `review "${review}" is a Tysons review on a ${region} page`);
    }
  }

  const diagram = str('diagram') as DiagramId | undefined;
  if (diagram && !(diagram in DIAGRAMS)) fail(file, `unknown diagram "${diagram}" (src/components/diagrams)`);
  const photo = str('photo') as LabPhotoCode | undefined;
  if (photo && !(photo in LAB_PHOTOS)) fail(file, `unknown photo "${photo}"`);
  if (photo && region === 'va' && photo !== ('P24' as LabPhotoCode)) fail(file, 'Virginia pages never show a lab photo');

  const related = list('related');
  if (related.some((r) => !r.startsWith('/'))) fail(file, '"related" must be site paths');

  const page: TopicPage = {
    type,
    path:
      type === 'problem' ? `/services/${service}/${slug}` : type === 'brand' ? `/brands/${slug}` : type === 'guide' ? `/guides/${slug}` : STATE_PATHS[slug],
    slug,
    service,
    title: str('title', true)!,
    metaTitle: str('metaTitle'),
    description: str('description', true)!,
    region,
    answer: str('answer', true)!,
    review,
    stopHeading: str('stopHeading'),
    stop: list('stop'),
    bodyHeading: str('bodyHeading'),
    processHeading: str('processHeading'),
    processIntro: str('processIntro'),
    costHeading: str('costHeading'),
    costFactors: list('costFactors'),
    faq,
    diagram,
    diagramCaption: str('diagramCaption'),
    photo,
    related,
    publishDate: str('publishDate'),
    updated: str('updated'),
    body: content.trim(),
  };

  if (/\$\s?\d|\d+\s?%|same[- ]day|by appointment/i.test(JSON.stringify(page))) {
    fail(file, 'contains a price, a percentage, "same day" or "by appointment" (content rules)');
  }
  if (region === 'va' && !isVirginiaPath(page.path)) {
    // The header, footer and site-wide schema switch to the Tysons-only version by URL (isVirginiaPath).
    fail(file, `region va needs a Virginia URL: the slug must end in "-va" (got ${page.path})`);
  }
  if (region === 'va') {
    const { body, ...rest } = page;
    const text = JSON.stringify({ ...rest, path: undefined, related: undefined }) + body;
    const hit = text.match(VA_BANNED);
    if (hit) fail(file, `Virginia page mentions "${hit[0]}" (Virginia rule)`);
  }
  return page;
}

function readDir(dir: string): string[] {
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.mdx')) : [];
}

const slugOf = (file: string) => file.replace(/\.mdx$/, '');
const checkSlug = (file: string, slug: string) => {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail(file, 'file name must be a lowercase slug');
};

let cache: TopicPage[] | null = null;

/** Every public content page (fixtures excluded). */
export function allTopicPages(serviceIds?: string[]): TopicPage[] {
  if (cache && process.env.NODE_ENV === 'production') return cache;
  const pages: TopicPage[] = [];
  const problemsDir = path.join(ROOT, 'problems');
  if (fs.existsSync(problemsDir)) {
    for (const service of fs.readdirSync(problemsDir)) {
      const dir = path.join(problemsDir, service);
      if (!fs.statSync(dir).isDirectory()) continue;
      if (serviceIds && !serviceIds.includes(service)) fail(dir, `"${service}" is not a service page`);
      for (const f of readDir(dir)) {
        checkSlug(path.join(dir, f), slugOf(f));
        pages.push(parse(path.join(dir, f), 'problem', slugOf(f), service));
      }
    }
  }
  for (const [type, sub] of [['brand', 'brands'], ['guide', 'guides'], ['state', 'states']] as const) {
    const dir = path.join(ROOT, sub);
    for (const f of readDir(dir)) {
      checkSlug(path.join(dir, f), slugOf(f));
      pages.push(parse(path.join(dir, f), type, slugOf(f)));
    }
  }
  cache = pages;
  return pages;
}

export const topicPagesOfType = (type: ContentType) => allTopicPages().filter((p) => p.type === type);

export const getTopicPage = (pathname: string) => allTopicPages().find((p) => p.path === pathname) ?? null;

/** The example file for a type (content/_fixtures/<type>.mdx), for /dev/ui only. */
export function fixture(type: ContentType): TopicPage {
  const file = path.join(FIXTURES, `${type}.mdx`);
  const slug = type === 'state' ? 'virginia' : `example-${type}`;
  return parse(file, type, slug, type === 'problem' ? 'hard-drive-recovery' : undefined);
}
