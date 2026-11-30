// SEO change list v7, V5: thin legacy service pages for work the client doesn't sell. They stay live and
// linked from /services, but carry `noindex, follow` and are left out of the sitemap.
export const NOINDEX_SERVICE_IDS = [
  'data-security',
  'email-security',
  'data-backup',
  'email-recovery',
  'remote-recovery',
  'data-duplication',
  'linux-recovery',
  'unix-recovery',
];
