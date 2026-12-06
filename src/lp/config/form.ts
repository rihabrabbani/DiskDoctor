// LpForm options. Values are HubSpot property values and must match the portal exactly.

export const DEVICE_VALUES = {
  external: 'External or desktop hard drive',
  laptop: 'Laptop hard drive',
  ssd: 'SSD / NVMe',
  raid: 'RAID, NAS or server',
  phone: 'Phone, SD card or USB stick',
  other: 'Other',
} as const;

export type DeviceValue = (typeof DEVICE_VALUES)[keyof typeof DEVICE_VALUES];

export const DEVICES: { label: string; value: DeviceValue }[] = [
  { label: 'External hard drive', value: DEVICE_VALUES.external },
  { label: 'Laptop hard drive', value: DEVICE_VALUES.laptop },
  { label: 'SSD or NVMe', value: DEVICE_VALUES.ssd },
  { label: 'RAID, NAS or server', value: DEVICE_VALUES.raid },
  { label: 'Something else', value: DEVICE_VALUES.other },
];

/** Brief v2 Part E (7 Dec): the /lp trust pages use the one-step form. Set to false to bring back the two-step
 *  form (drive type first, then contact details) on every trust page. /lp/raid-nas-server always keeps two steps. */
export const LP_FORM_ONE_STEP = true;

/** No longer offered on the form (ads brief 16 Nov); the API still refuses it. */
export const STEER_DEVICE: DeviceValue = DEVICE_VALUES.phone;

/** dd_symptoms options = these labels. */
export const SYMPTOMS = [
  'Clicking or beeping',
  'Not detected',
  'Dropped',
  'Water or power damage',
  'Asks to format',
  'Deleted files',
  'Something else',
] as const;

export type Symptom = (typeof SYMPTOMS)[number];

/** dd_urgency options: the stored values stay the same, only the labels imply business. */
export const URGENCY = ['Today', 'This week', 'No rush'] as const;
export const URGENCY_LABELS: Record<(typeof URGENCY)[number], string> = {
  Today: 'Work is stopped – as soon as possible',
  'This week': 'Needed within a few days',
  'No rush': 'No hard deadline',
};

/** dd_files_needed options (multi, joined with ";"). */
export const FILES_NEEDED = [
  'Work documents',
  'Accounting or database files',
  'Email',
  'Photos and videos',
  'Everything on the drive',
  'Not sure',
] as const;

/** dd_prior_attempt options. */
export const PRIOR_ATTEMPT = [
  'No',
  'Recovery software was run',
  'Another shop or lab tried',
  'The drive was opened',
  'Not sure',
] as const;

/** dd_raid_level options (RAID / NAS / server path only). */
export const RAID_LEVELS = ['0', '1', '5', '6', '10', 'Other', 'Not sure'] as const;

/** dd_contact_pref options. */
export const CONTACT_PREFS = ['Call', 'Text', 'Email'] as const;

/** service_state options. */
export const STATES = [
  'Maryland',
  'Virginia',
  'Washington, DC',
  'Delaware',
  'Pennsylvania',
  'New Jersey',
  'New York',
  'Other US state',
] as const;

export const LEAD_CHANNELS = [
  'google_ads',
  'organic_search',
  'gbp',
  'lsa',
  'direct',
  'referral',
  'other',
  'ai_assistant',
] as const;

/** The 11 dd_ attribution hidden fields, filled from the dd_attr cookie GTM sets. */
export const ATTRIBUTION_FIELDS = [
  'dd_gclid',
  'dd_gbraid',
  'dd_wbraid',
  'dd_utm_source',
  'dd_utm_medium',
  'dd_utm_campaign',
  'dd_utm_term',
  'dd_utm_content',
  'dd_landing_page',
  'dd_lead_channel',
  'dd_ga_client_id',
] as const;

export type Attribution = Partial<Record<(typeof ATTRIBUTION_FIELDS)[number], string>>;
