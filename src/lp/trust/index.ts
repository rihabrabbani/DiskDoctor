import type { LabPhotoCode } from '@/data/labPhotos';
import { COLUMBIA_MAPS_URL, TYSONS_MAPS_URL } from '@/lib/site';
import { DEVICE_VALUES, type DeviceValue } from '@/lp/config/form';
import pagesData from './pages.json';
import reviewsData from './reviews.json';

// Ads brief 29 Nov 2026 ("trust" template): 59 pages at /lp/<region>/<slug>, copy from pages.json and
// reviews.json exactly as supplied (DiskDoctors-LP-Developer-Brief.zip). One change on the user's call
// (29 Nov): "Business and personal files/data" bullets say "family" (no "personal" outside /privacy).
// Also decided 29 Nov: free pickup (Maryland) and Tysons walk-ins Mon–Fri 9–5 go live as the brief has
// them, and reviews C27/C32 are shown.
// Pickup-return brief (6 Dec 2026): pickup AND return are free across Maryland, Northern Virginia and DC (client,
// 5 Dec). This cancels the 29 Nov "pickup = Maryland only, never mention the return" rule.
// /lp/raid-nas-server is not part of this: it stays on the old template (LpPage).

export type Region = 'md' | 'va';

export type TrustReview = {
  id: string;
  profile: 'columbia' | 'tysons';
  name: string;
  year: string;
  stars: number;
  text: string;
  profile_url: string;
  /** Reviewer's Google profile photo, hotlinked (never copied to our server: audit fix C-08). */
  photo_url: string;
  /** Opens this exact review on Google Maps ("Verify on Google"). */
  review_url: string;
  /** Full name as shown on Google: alt text only; the card shows `name`. */
  google_name: string;
};

export type TrustPageData = {
  slug: string;
  region: Region;
  type: 'general' | 'city' | 'device' | 'brand' | 'symptom' | 'mac';
  h1: string;
  subline: string;
  primary_keyword: string;
  keywords: string[];
  meta_title: string;
  meta_description: string;
  hero_review: string;
  pricing_review: string;
  reviews: string[];
  intro_heading: string;
  intro_body: string;
  bullets: string[];
  faq: { q: string; a: string }[];
  form_tile?: string;
};

export const TRUST_PAGES = pagesData as TrustPageData[];

const REVIEWS = new Map((reviewsData as TrustReview[]).map((r) => [r.id, r]));

export function trustPage(region: string, slug: string): TrustPageData | undefined {
  return TRUST_PAGES.find((p) => p.region === region && p.slug === slug);
}

export const trustPath = (p: Pick<TrustPageData, 'region' | 'slug'>) => `/lp/${p.region}/${p.slug}`;

// Ads v6 (30 Nov, from Clarity): the two questions old-template visitors tapped most go first on every page.
// Virginia pages drop "Can I bring my drive to your Tysons office?", which the new walk-in answer replaces.
const TURNAROUND_FAQ = {
  q: 'How long does it take?',
  a: "It depends on the drive and the damage. After the free evaluation you get the expected time together with your fixed quote, before any work starts. If it's urgent, tell us when you call.",
};
const BRING_IN_FAQ: Record<Region, { q: string; a: string }> = {
  md: {
    q: 'Do I have to bring the drive in?',
    a: 'No. We offer free pickup and return across Maryland (we confirm the details on your call), or you can drop it off at our Columbia lab.',
  },
  va: {
    q: 'Do I have to bring the drive in?',
    a: "You can walk in to our Tysons office Monday to Friday, 9 to 5, with no appointment needed. If you can't come in, call us and we'll work out the easiest way to get the drive to us.",
  },
};
const MERGED_FAQ = 'Can I bring my drive to your Tysons office?';

// Ads v6 follow-up (30 Nov): two pages already ask about turnaround. There the page's own question (answer
// unchanged) takes first place instead of the generic one, so turnaround is asked only once.
const OWN_TURNAROUND_FAQ = new Set(['How fast can you recover my data?', 'How long does hard disk recovery take?']);

export function trustFaq(p: TrustPageData): TrustPageData['faq'] {
  const own = p.faq.find((f) => OWN_TURNAROUND_FAQ.has(f.q));
  const rest = p.faq.filter((f) => f !== own && f.q !== MERGED_FAQ);
  return [own ?? TURNAROUND_FAQ, BRING_IN_FAQ[p.region], ...rest];
}

/** A review by id. Maryland pages may only use Columbia reviews, Virginia pages only Tysons ones. */
export function trustReview(id: string, region: Region): TrustReview {
  const r = REVIEWS.get(id);
  if (!r) throw new Error(`lp trust reviews.json: unknown review "${id}"`);
  const want = region === 'va' ? 'tysons' : 'columbia';
  if (r.profile !== want) throw new Error(`lp trust: review ${id} (${r.profile}) on a ${region} page`);
  return r;
}

// Trust bar rating and count, one value per Google profile. Ads updates these weekly.
export const PROFILES = {
  columbia: { rating: '4.9', count: 58, mapsUrl: COLUMBIA_MAPS_URL },
  tysons: { rating: '5.0', count: 11, mapsUrl: TYSONS_MAPS_URL },
} as const;

// Per-region facts. Phone numbers are written in tel: links exactly as on the old pages (call tracking
// swaps them). Virginia pages never say where the recovery is done: no "lab", Columbia or Maryland.
export const REGION = {
  md: {
    profile: 'columbia' as const,
    phone: '(410) 937-7332',
    tel: 'tel:+14109377332',
    serviceState: 'Maryland',
    placeH: 'Our lab in Columbia, MD',
    placeLine: 'Our lab: 10015 Old Columbia Rd, Suite B-215, Columbia, MD 21046',
    hours: 'Walk-ins Mon–Fri 8:30–5',
    walkIn: 'Walk-in lab in Columbia',
    teamSub: 'The people who handle your drive in our Columbia lab.',
    /** Brief v2 A5: one line under the form's submit button. */
    formNote: 'Free evaluation · Free pickup & return across Maryland',
  },
  va: {
    profile: 'tysons' as const,
    phone: '(571) 202-8529',
    tel: 'tel:+15712028529',
    serviceState: 'Virginia',
    placeH: 'Our Tysons office',
    placeLine: '8300 Boone Blvd, Suite 513, Tysons, VA 22182',
    hours: 'Walk-ins Mon–Fri 9–5',
    walkIn: 'Walk-in office in Tysons',
    teamSub: 'Talk to our team at our Tysons office.',
    formNote: 'Free evaluation · Free pickup & return across Northern Virginia and DC',
  },
};

export const CHIPS: Record<Region, string[]> = {
  md: ['Free Pickup & Return*', 'No Data, No Charge', 'See Your Files Before You Pay', 'Fixed Quote', 'Free Evaluation'],
  va: ['Free Pickup & Return*', 'No Data, No Charge', 'See Your Files Before You Pay', 'Fixed Quote', 'Free Evaluation', 'Walk In: Tysons Office'],
};

/** Footnote under the chips (the "*" on Free Pickup & Return). Virginia: no lab, Columbia or Maryland. */
export const PICKUP_NOTE: Record<Region, string> = {
  md: 'Free pickup and return across Maryland. We confirm the details on your call.',
  va: 'Free pickup and return across Northern Virginia and DC. We confirm the details on your call.',
};

export const PRICING_STEPS = [
  { title: 'Free evaluation', text: 'We look at your drive and tell you what happened. No charge.' },
  { title: 'A fixed quote', text: 'You get one price before any work starts. It doesn’t change, even if the job takes us longer.' },
  { title: 'See your files first', text: 'We send you the list of recovered files before you pay.' },
  { title: 'No data, no charge', text: 'If we can’t recover what you need, you don’t pay for the recovery.' },
];

const SHARED_OFFERS = [
  { title: 'Fixed quote', text: 'One price before any work starts, and it doesn’t change, even if the job takes us longer.' },
  { title: 'See your files before you pay', text: 'We send you the list of recovered files before you pay.' },
  { title: 'No data, no charge', text: 'If we can’t recover what you need, you don’t pay for the recovery.' },
  { title: 'Free evaluation', text: 'We look at your drive and tell you what happened, at no charge.' },
];

export const OFFERS: Record<Region, { title: string; text: string }[]> = {
  md: [
    { title: 'Free pickup & return', text: 'We collect your drive and bring it back to you, free, anywhere in Maryland. We confirm the details on your call.' },
    { title: 'Walk-in lab in Columbia', text: 'Walk in Monday to Friday, 8:30 to 5, at 10015 Old Columbia Rd, Suite B-215.' },
    ...SHARED_OFFERS,
  ],
  va: [
    { title: 'Walk in to our Tysons office', text: 'Walk in Monday to Friday, 9 to 5, at 8300 Boone Blvd, Suite 513.' },
    { title: 'Free pickup & return', text: 'We collect your drive and bring it back to you, free, across Northern Virginia and DC. We confirm the details on your call.' },
    ...SHARED_OFFERS,
  ],
};

// Lab photos for the Maryland "place" block, by page type (real photos P1–P19). Virginia pages: none.
const SSD_SLUGS = ['ssd-recovery', 'nvme-m2-data-recovery', 'samsung-ssd-data-recovery', 'crucial-ssd-data-recovery'];
export function labPhotos(p: TrustPageData): LabPhotoCode[] {
  if (p.region === 'va') return [];
  if (SSD_SLUGS.includes(p.slug)) return ['P16', 'P4', 'P5', 'P10'];
  if (p.type === 'device' || p.type === 'brand' || p.type === 'symptom') return ['P16', 'P1', 'P8', 'P19'];
  return ['P16', 'P1', 'P2', 'P18'];
}

/** Form step 1 preset from form_tile (step 1 still shows). "hard-drive" and "mac" preset nothing, as before. */
export function presetDevice(p: TrustPageData): DeviceValue | undefined {
  if (p.form_tile === 'ssd') return DEVICE_VALUES.ssd;
  if (p.form_tile === 'external') return DEVICE_VALUES.external;
  return undefined;
}

// lp_variant / dd_lp_variant: the three URLs per region that were live before keep their old value, so
// reports stay continuous; every other page is region/slug.
const OLD_VARIANTS: Record<string, string> = { 'data-recovery': 'data-recovery', 'hard-drive-recovery': 'hard-drive', 'ssd-recovery': 'ssd' };
export const trustVariant = (p: TrustPageData) => `${p.region}/${OLD_VARIANTS[p.slug] ?? p.slug}`;
