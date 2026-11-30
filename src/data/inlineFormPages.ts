// SEO v7, V2 (30 Nov 2026; Ads agreed, task 378): the /lp 2-step form runs inline on these two office
// pages (LocationLeadForm). The variant goes to HubSpot as dd_lp_variant; LpForm uses Virginia copy (no lab
// mention) when it starts with "va/". /api/lp-lead accepts these variants next to the /lp ones.
export const INLINE_FORM_PAGES: Record<string, { variant: string; phone: string; tel: string; serviceState: string }> = {
  'columbia-md': { variant: 'md/site-columbia-md', phone: '(410) 937-7332', tel: 'tel:+14109377332', serviceState: 'Maryland' },
  'tysons-va': { variant: 'va/site-tysons-va', phone: '(571) 202-8529', tel: 'tel:+15712028529', serviceState: 'Virginia' },
};

/** Section id the page's free-evaluation buttons scroll to. */
export const LEAD_FORM_ID = 'free-evaluation';
