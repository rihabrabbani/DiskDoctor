// Blog posts whose slugs ended in "-2" with no twin, renamed per the P2 blog cleanup.
// Old URLs 301 to the new ones (next.config.ts). The posts themselves live in content/blog/<new-slug>.mdx.
export const blogSlugRenames: Record<string, string> = {
  'cloud-data-recovery-solutions-for-lost-files-2': 'cloud-data-recovery-solutions-for-lost-files',
  'data-loss-prevention-best-practices-for-maryland-residents-2': 'data-loss-prevention-best-practices-for-maryland-residents',
  'data-recovery-for-maryland-residents-common-scenarios-soluti-2': 'data-recovery-for-maryland-residents-common-scenarios-solutions',
  'data-recovery-myths-what-you-need-to-know-in-2023-2': 'data-recovery-myths-what-you-need-to-know',
  'emergency-data-recovery-for-power-surge-damage-2': 'emergency-data-recovery-for-power-surge-damage',
  'hard-drive-clicking-causes-and-recovery-solutions-2': 'hard-drive-clicking-causes-and-recovery-solutions',
  'understanding-data-recovery-options-for-business-continuity-2': 'understanding-data-recovery-options-for-business-continuity',
};

export const currentBlogSlug = (slug: string) => blogSlugRenames[slug] ?? slug;
