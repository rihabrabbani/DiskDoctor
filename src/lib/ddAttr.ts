// R1-D5: lead-source fields for the main site's form (SiteLeadForm) read the same way the landing-page form
// (src/components/lp/LpForm.tsx, readAttr + attributionFields) reads them, so both forms send what GTM decided.
// GTM sets the dd_attr cookie on every page: JSON {first, last}, possibly URI-encoded, with its own channel
// rules. Hidden fields come from `last`, falling back to `first` for click IDs and the landing page. Only when
// dd_attr is missing (GTM blocked) do they come from src/lib/leadSource.ts (fallbackFields). Copied, not moved:
// LpForm stays as it is.
// R1-D8: the cookie keeps an old ad click as "google_ads" with the click's `ts`. The 1-day rule (an ad touch
// older than 24 hours is sent as "direct") is NOT in the cookie: it lives in GTM tag 35 ("fill embed"), which
// filled the old HubSpot embed. dd_lead_channel here repeats tag 35 exactly (live container v17).
import { LEAD_CHANNELS } from '@/lp/config/form';
import { fallbackFields } from '@/lib/leadSource';

export type Touch = Partial<Record<'gclid' | 'gbraid' | 'wbraid' | 'src' | 'med' | 'cmp' | 'term' | 'cnt' | 'lp' | 'ch' | 'ref', string>> & {
  /** Time of the touch (ms since epoch), set by GTM. */
  ts?: number;
};
export type DdAttr = { first?: Touch; last?: Touch };

function cookie(name: string) {
  const row = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`));
  return row ? row.slice(name.length + 1) : '';
}

/** The dd_attr cookie GTM sets, or {} when it is missing or unreadable. */
export function readAttr(): DdAttr {
  const raw = cookie('dd_attr');
  if (!raw) return {};
  for (const decode of [(s: string) => s, decodeURIComponent]) {
    try {
      const value = JSON.parse(decode(raw));
      if (value && typeof value === 'object') return value as DdAttr;
    } catch {}
  }
  return {};
}

/** GA4 client id from the _ga cookie ("GA1.1.123.456" → "123.456"). */
export function gaClientId(): string {
  return cookie('_ga').match(/\d+\.\d+$/)?.[0] || '';
}

/** The 11 dd_ hidden fields: from dd_attr like LpForm, or from leadSource.ts when GTM is blocked. */
export function siteAttributionFields(attr: DdAttr): Record<string, string> {
  if (!attr.last && !attr.first) return { ...fallbackFields(), dd_ga_client_id: gaClientId() };
  const last = attr.last || {};
  const first = attr.first || {};
  const get = (key: Exclude<keyof Touch, 'ts'>, fallback = false) => last[key] || (fallback ? first[key] : '') || '';
  // GTM tag 35: a = last || first; an ad touch older than 1 day (864e5 ms) is "direct"; no channel is "direct".
  const a = attr.last || attr.first || {};
  const ts = Number(a.ts) || 0;
  const ch = a.ch === 'google_ads' && ts && Date.now() - ts > 864e5 ? 'direct' : a.ch || 'direct';
  return {
    dd_gclid: get('gclid', true),
    dd_gbraid: get('gbraid', true),
    dd_wbraid: get('wbraid', true),
    dd_utm_source: get('src'),
    dd_utm_medium: get('med'),
    dd_utm_campaign: get('cmp'),
    dd_utm_term: get('term'),
    dd_utm_content: get('cnt'),
    dd_landing_page: get('lp', true),
    dd_lead_channel: (LEAD_CHANNELS as readonly string[]).includes(ch) ? ch : 'unknown',
    dd_ga_client_id: gaClientId(),
  };
}

/** One id per form, reused on a retry (conv_id in the dd_lead handoff), as LpForm does. */
export function uuid() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}
