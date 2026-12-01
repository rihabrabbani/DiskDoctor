import { NextResponse, type NextRequest } from 'next/server';
import { isValidEmail, isValidPhone, toE164 } from '@/lp/phone';
import { SITE_ATTRIBUTION_FIELDS, SITE_DEVICES, SITE_FORM_SUBMIT_URL, SITE_STATES, SITE_SYMPTOMS } from '@/lib/siteForm';

// R1.12: SiteLeadForm → HubSpot Forms Submission API v3, CONTACT form (HUBSPOT_FORM_ID), the same way
// /api/lp-lead posts to the LP form. Not a write endpoint for site content: it only forwards a lead.
// The visitor only ever sees {ok}; HubSpot errors are logged here.

const MIN_FILL_MS = 3000;
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;

// Best effort: per server instance, no shared store. HubSpot's own spam filtering stays on.
const recent = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > RATE_LIMIT;
}

const str = (value: unknown, max = 500) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const oneOf = (value: string, options: readonly string[]) => options.includes(value);
const reject = (reason: string, status = 400) => {
  console.warn(`[site-lead] rejected: ${reason}`);
  return NextResponse.json({ ok: false }, { status });
};

export async function POST(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return reject('bad json');
  }

  if (str(body.website)) return reject('honeypot');
  if (typeof body.elapsedMs !== 'number' || body.elapsedMs < MIN_FILL_MS) return reject('too fast');
  if (ip && rateLimited(ip)) return reject('rate limit', 429);

  const device = str(body.device, 80);
  const state = str(body.state, 80);
  const firstname = str(body.firstname, 100).replace(/\s+/g, ' ');
  const lastname = str(body.lastname, 100).replace(/\s+/g, ' ');
  const email = str(body.email, 200);
  const phone = str(body.phone, 40);
  const symptoms = Array.isArray(body.symptoms) ? body.symptoms.map((s) => str(s, 80)) : [];
  const details = str(body.details, 2000);

  if (!oneOf(device, SITE_DEVICES.map((d) => d.value))) return reject('device');
  if (state && !oneOf(state, SITE_STATES)) return reject('state');
  if (!symptoms.every((s) => oneOf(s, SITE_SYMPTOMS))) return reject('symptoms');
  // Required on the contact form: First Name, Email, Phone Number, What needs recovery?, Issue Details.
  if (!firstname || !isValidEmail(email) || !isValidPhone(phone)) return reject('contact fields');
  const message = [symptoms.length ? `What failed: ${[...new Set(symptoms)].join('; ')}` : '', details].filter(Boolean).join('\n\n');
  if (!message) return reject('details');

  const values: Record<string, string> = {
    firstname,
    lastname,
    email: email.toLowerCase(),
    phone: toE164(phone),
    recovery_device_type: device,
    service_state: state,
    message,
  };
  const attribution = (body.attribution && typeof body.attribution === 'object' ? body.attribution : {}) as Record<string, unknown>;
  for (const key of SITE_ATTRIBUTION_FIELDS) values[key] = str(attribution[key], 300);

  const hutk = req.cookies.get('hubspotutk')?.value;
  const payload = {
    fields: Object.entries(values)
      .filter(([, value]) => value)
      .map(([name, value]) => ({ objectTypeId: '0-1', name, value })),
    context: {
      ...(hutk ? { hutk } : {}),
      pageUri: str(body.pageUri, 1000),
      pageName: str(body.pageName, 300),
      ...(ip ? { ipAddress: ip } : {}),
    },
  };

  try {
    const res = await fetch(SITE_FORM_SUBMIT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.error(`[site-lead] HubSpot ${res.status}: ${(await res.text()).slice(0, 1000)}`);
      return NextResponse.json({ ok: false }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[site-lead] HubSpot request failed', error);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
