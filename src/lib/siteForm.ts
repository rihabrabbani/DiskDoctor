// R1.12: the main site's lead form (SiteLeadForm) → the HubSpot CONTACT form (HUBSPOT_FORM_ID, the SEO
// form). Ad landing pages keep their own form (LpForm → LP_FORM_GUID). Never mix the two.
// Field names and options are the contact form's own (read from the live form on 1 Dec 2026):
// First Name*, Last Name, Email*, Phone Number*, What needs recovery?* (recovery_device_type),
// Your state (service_state), Issue Details* (message), plus the hidden dd_ lead-source fields.
import { HUBSPOT_FORM_ID, HUBSPOT_PORTAL_ID } from '@/lib/site';

/** Brief v2 Part E (7 Dec): SiteLeadForm is one screen (Name, Phone, Email, what happened, drive type) with no
 *  "Your state" dropdown (optional on the contact form; pages that know it send it). Set to false to bring back
 *  the two-step form with the state dropdown everywhere. */
export const SITE_FORM_ONE_STEP = true;

export const SITE_FORM_SUBMIT_URL = `https://api.hsforms.com/submissions/v3/integration/submit/${HUBSPOT_PORTAL_ID}/${HUBSPOT_FORM_ID}`;

/** "What needs recovery?" values, exactly as the contact form has them. "Phone, SD card or USB stick" is a
 *  form option too, but the site doesn't offer that work, so the site form never shows it. */
export const SITE_DEVICES = [
  { label: 'External or desktop hard drive', value: 'External or desktop hard drive' },
  { label: 'Laptop hard drive', value: 'Laptop hard drive' },
  { label: 'SSD / NVMe', value: 'SSD / NVMe' },
  { label: 'RAID, NAS or server', value: 'RAID, NAS or server' },
  { label: 'Other', value: 'Other' },
] as const;

/** "Your state" options of the contact form. */
export const SITE_STATES = [
  'Maryland',
  'Virginia',
  'Washington, DC',
  'Delaware',
  'Pennsylvania',
  'New Jersey',
  'New York',
  'Other US state',
] as const;

/** Step 1 "what failed" chips. Not a HubSpot field: the picks go at the top of Issue Details (message). */
export const SITE_SYMPTOMS = [
  'Clicking or beeping',
  'Not detected',
  'Dropped',
  'Water or power damage',
  'Asks to format',
  'Deleted files',
  'Something else',
] as const;

/** Hidden lead-source fields the contact form has (src/lib/leadSource.ts + GA client id). */
export const SITE_ATTRIBUTION_FIELDS = [
  'dd_utm_source',
  'dd_utm_medium',
  'dd_utm_campaign',
  'dd_utm_term',
  'dd_utm_content',
  'dd_gclid',
  'dd_gbraid',
  'dd_wbraid',
  'dd_landing_page',
  'dd_lead_channel',
  'dd_ga_client_id',
] as const;
