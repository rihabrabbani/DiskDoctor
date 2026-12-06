// R1.9: every redirect on the site, in one place. next.config.ts serves the active ones (301 or 308) and,
// when the config loads (every build and `next dev`), runs scripts/check-redirects.mjs, which fails the
// build if an active redirect points to a URL that doesn't exist (no route / no content file), points to a
// removed (410) page, or is part of a chain longer than one hop.
//
// Planned consolidations sit here with `active: false` until SEO OPS ships their target page; flip the flag
// in the same change that adds the target's content file. While a redirect is inactive nothing changes:
// the source keeps serving, and the target (if it has no file yet) is a 404 and out of the sitemap.
// Removed pages are not redirected: they answer 410 (src/lib/gone.ts).
//
// No dependencies here: next.config.ts imports this file.

export type Redirect = {
  source: string;
  destination: string;
  /** 301 (moved permanently) or 308 (permanent, method kept). */
  statusCode: 301 | 308;
  active: boolean;
  note: string;
};

// Blog posts whose slugs ended in "-2" with no twin, renamed in the P2 blog cleanup (Nov 2026).
// The posts live in content/blog/<new-slug>.mdx.
export const blogSlugRenames: Record<string, string> = {
  'cloud-data-recovery-solutions-for-lost-files-2': 'cloud-data-recovery-solutions-for-lost-files',
  'data-loss-prevention-best-practices-for-maryland-residents-2': 'data-loss-prevention-best-practices-for-maryland-residents',
  'data-recovery-for-maryland-residents-common-scenarios-soluti-2': 'data-recovery-for-maryland-residents-common-scenarios-solutions',
  'data-recovery-myths-what-you-need-to-know-in-2023-2': 'data-recovery-myths-what-you-need-to-know',
  'emergency-data-recovery-for-power-surge-damage-2': 'emergency-data-recovery-for-power-surge-damage',
  'hard-drive-clicking-causes-and-recovery-solutions-2': 'hard-drive-clicking-causes-and-recovery-solutions',
  'understanding-data-recovery-options-for-business-continuity-2': 'understanding-data-recovery-options-for-business-continuity',
};

// Consolidations (brief R1.9): off until the target page exists. R2.4 (7 Dec 2026): the clicking, RAID 5 and
// Maryland ones are on, in the commit that publishes their pages. Power surge stays off (task 431: the post stays).
const CONSOLIDATIONS: Redirect[] = [
  {
    source: '/blog/hard-drive-clicking-causes-and-recovery-solutions',
    destination: '/services/hard-drive-recovery/clicking',
    statusCode: 301,
    active: true,
    note: 'Consolidate into the clicking problem page',
  },
  {
    source: '/blog/why-is-my-external-hard-drive-clicking',
    destination: '/services/hard-drive-recovery/clicking',
    statusCode: 301,
    active: true,
    note: 'Consolidate into the clicking problem page',
  },
  {
    source: '/blog/raid-5-failed-two-drives',
    destination: '/services/raid-recovery/raid-5',
    statusCode: 301,
    active: true,
    note: 'Consolidate into the RAID 5 problem page',
  },
  {
    source: '/blog/emergency-data-recovery-for-power-surge-damage',
    destination: '/services/hard-drive-recovery/power-surge',
    statusCode: 301,
    active: false,
    note: 'Consolidate into the power-surge problem page',
  },
  {
    source: '/blog/data-recovery-for-maryland-residents-common-scenarios-solutions',
    destination: '/data-recovery-maryland',
    statusCode: 301,
    active: true,
    note: 'Consolidate into the Maryland state hub',
  },
];

// A renamed "-2" slug whose post was consolidated goes straight to the final page (one hop, no chain).
const finalTarget = (path: string) => CONSOLIDATIONS.find((r) => r.active && r.source === path)?.destination ?? path;

export const REDIRECTS: Redirect[] = [
  { source: '/home', destination: '/', statusCode: 308, active: true, note: 'Old homepage alias' },
  ...Object.entries(blogSlugRenames).map(([oldSlug, newSlug]) => ({
    source: `/blog/${oldSlug}`,
    destination: finalTarget(`/blog/${newSlug}`),
    statusCode: 301 as const,
    active: true,
    note: 'Blog slug rename (P2 cleanup, Nov 2026)',
  })),
  ...CONSOLIDATIONS,
];

export const activeRedirects = () => REDIRECTS.filter((r) => r.active);

/** Paths that currently redirect away: never listed (sitemap, llms.txt, blog listing). */
export const redirectedPaths = () => new Set(activeRedirects().map((r) => r.source));
