'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { EMAIL, HUBSPOT_FORM_ID, PHONE_DISPLAY, PHONE_TEL } from '@/lib/site';
import { readAttr, siteAttributionFields, uuid } from '@/lib/ddAttr';
import { isValidEmail, isValidPhone, toE164 } from '@/lp/phone';
import { SITE_DEVICES, SITE_FORM_ONE_STEP, SITE_STATES, SITE_SYMPTOMS } from '@/lib/siteForm';
import './forms.css';

// R1.12: the main site's own lead form. Two steps like the landing pages' form (what failed + device, then
// contact details), but it posts to the HubSpot CONTACT form through /api/site-lead (never the LP form).
// No iframe, no HubSpot embed script. On success: a full page load of /thank-you, as the old embed did, so
// GTM's generate_lead fires from the page view unchanged.
// R1-D5: the dd_ fields come from GTM's dd_attr cookie like LpForm's (src/lib/ddAttr.ts), and on success the
// form leaves the same tracking handoff as LpForm (tracking spec section 6, keys as GTM v12 expects):
// sessionStorage dd_lead + dd_ec, dataLayer dd_form_submit, dd_cta removed.
// Brief v2 Part E: one screen when SITE_FORM_ONE_STEP (src/lib/siteForm.ts): Name, Phone, Email, "What happened to
// your drive?", drive type; no state dropdown (the page passes serviceState when it knows it). "What happened" and
// the drive type stay required: the HubSpot contact form requires Issue Details and What needs recovery?.

type Errors = Partial<Record<'device' | 'firstname' | 'email' | 'phone' | 'details', string>>;

export default function SiteLeadForm({
  title = 'Book your free evaluation',
  phone = PHONE_DISPLAY,
  tel = PHONE_TEL,
  va = false,
  presetDevice,
  headingLevel = 2,
  serviceState,
  submitLabel = 'Book my free evaluation',
}: {
  title?: string;
  phone?: string;
  tel?: string;
  /** Virginia pages: no "lab" in the copy. */
  va?: boolean;
  presetDevice?: (typeof SITE_DEVICES)[number]['value'];
  headingLevel?: 2 | 3;
  /** service_state when the page knows it (location pages); one-step form only, it has no state dropdown. */
  serviceState?: (typeof SITE_STATES)[number];
  /** Part B, B1.4: the submit button's label (the pickup page says "Schedule my free pickup"). */
  submitLabel?: string;
}) {
  const oneStep = SITE_FORM_ONE_STEP;
  const [step, setStep] = useState<1 | 2>(1);
  const [device, setDevice] = useState<string>(presetDevice ?? '');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [email, setEmail] = useState('');
  const [phoneValue, setPhoneValue] = useState('');
  const [state, setState] = useState<string>(oneStep ? (serviceState ?? '') : '');
  const [fullName, setFullName] = useState('');
  const [details, setDetails] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [apiFailed, setApiFailed] = useState(false);
  const loadedAt = useRef(0);
  const submissionId = useRef('');
  const honeypot = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const H = `h${headingLevel}` as 'h2' | 'h3';

  useEffect(() => {
    loadedAt.current = Date.now();
    // One ID per form: reused on a retry, so GTM and Ads see the same lead.
    submissionId.current = uuid();
  }, []);

  const focusField = (name: string) =>
    window.setTimeout(() => formRef.current?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus(), 0);

  const next = () => {
    if (!device) {
      setErrors({ device: 'Choose what needs recovery.' });
      focusField('device');
      return;
    }
    setErrors({});
    setStep(2);
    focusField('firstname');
  };

  const validate = (): Errors => {
    const found: Errors = {};
    if (oneStep) {
      if (!fullName.trim()) found.firstname = 'Enter your name.';
      if (!isValidPhone(phoneValue)) found.phone = 'Enter a phone number with area code.';
      if (!isValidEmail(email)) found.email = 'Enter a valid email address.';
      if (!details.trim()) found.details = 'Tell us briefly what happened.';
      if (!device) found.device = 'Choose what needs recovery.';
      return found;
    }
    if (!firstname.trim()) found.firstname = 'Enter your first name.';
    if (!isValidEmail(email)) found.email = 'Enter a valid email address.';
    if (!isValidPhone(phoneValue)) found.phone = 'Enter a phone number with area code.';
    if (!details.trim() && symptoms.length === 0) found.details = 'Tell us briefly what happened.';
    return found;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!oneStep && step === 1) return next();
    if (sending) return;
    const found = validate();
    setErrors(found);
    const order = oneStep ? (['firstname', 'phone', 'email', 'details', 'device'] as const) : (['firstname', 'email', 'phone', 'details'] as const);
    const firstBad = order.find((k) => found[k]);
    if (firstBad) {
      focusField(firstBad);
      return;
    }
    setSending(true);
    setApiFailed(false);
    const attr = readAttr();
    const attribution = siteAttributionFields(attr);
    // One-step has one Name field: the contact form keeps First Name / Last Name, so split it.
    const [first, ...rest] = oneStep ? fullName.trim().replace(/\s+/g, ' ').split(' ') : [firstname];
    let ok = false;
    try {
      const res = await fetch('/api/site-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          device,
          symptoms,
          firstname: oneStep ? first : firstname,
          lastname: oneStep ? rest.join(' ') : lastname,
          email,
          phone: phoneValue,
          state,
          details,
          attribution,
          pageUri: window.location.href,
          pageName: document.title,
          elapsedMs: Date.now() - loadedAt.current,
          website: honeypot.current?.value || '',
        }),
      });
      const json = res.ok ? await res.json() : null;
      ok = json?.ok === true;
    } catch {
      ok = false;
    }
    if (!ok) {
      setSending(false);
      setApiFailed(true);
      return;
    }

    // Tracking handoff (spec section 6), as LpForm: keys and values must match GTM v12 exactly. GTM's
    // "PV – Thank you (target lead)", the Ads "Form lead" conversion, enhanced conversions and
    // "Util – clear lead" read these.
    const lead = {
      form_id: HUBSPOT_FORM_ID,
      conv_id: submissionId.current,
      // R1-D8: the raw cookie channel, as GTM tag 36 (no 1-day rule there); 'direct' without dd_attr.
      ch: (attr.last || attr.first || {}).ch || 'direct',
      device,
      state,
      email: email.trim().toLowerCase(),
      phone_number: toE164(phoneValue),
      target: device !== 'Phone, SD card or USB stick',
    };
    try {
      sessionStorage.removeItem('dd_cta');
      sessionStorage.setItem('dd_lead', JSON.stringify(lead));
      sessionStorage.setItem('dd_ec', JSON.stringify({ email: lead.email, phone_number: lead.phone_number }));
      // R2.8: /thank-you shows (571) after a Virginia-page lead. Its own key: dd_lead stays exactly as GTM reads it.
      if (va) sessionStorage.setItem('dd_va', '1');
      else sessionStorage.removeItem('dd_va');
    } catch {}
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'dd_form_submit', dd_form_id: lead.form_id, dd_lead_type: lead.device, dd_lead_channel: lead.ch });
    window.location.assign('/thank-you');
  };

  const err = (key: keyof Errors) =>
    errors[key] ? (
      <p id={`sf-${key}-err`} className="dd-sf-err">
        {errors[key]}
      </p>
    ) : null;
  const invalid = (key: keyof Errors) =>
    errors[key] ? { 'aria-invalid': true as const, 'aria-describedby': `sf-${key}-err` } : {};

  if (oneStep) {
    return (
      <form ref={formRef} className="dd-sf is-onestep" onSubmit={submit} noValidate aria-label={title}>
        <div className="dd-sf-head">
          <H>{title}</H>
        </div>

        {/* Honeypot: hidden from people, filled by bots. */}
        <div className="dd-sr" aria-hidden="true">
          <label>
            Website
            <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <label className="dd-sf-field">
          <span>
            Name <span aria-hidden="true">*</span>
          </span>
          <input name="firstname" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} required {...invalid('firstname')} />
          {err('firstname')}
        </label>
        <label className="dd-sf-field">
          <span>
            Phone <span aria-hidden="true">*</span>
          </span>
          <input type="tel" name="phone" autoComplete="tel" inputMode="tel" value={phoneValue} onChange={(e) => setPhoneValue(e.target.value)} required {...invalid('phone')} />
          {err('phone')}
        </label>
        <label className="dd-sf-field">
          <span>
            Email <span aria-hidden="true">*</span>
          </span>
          <input type="email" name="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required {...invalid('email')} />
          {err('email')}
        </label>
        <label className="dd-sf-field">
          <span>
            What happened to your drive? <span aria-hidden="true">*</span>
          </span>
          <input name="details" maxLength={2000} placeholder="e.g. clicking, not detected, dropped" value={details} onChange={(e) => setDetails(e.target.value)} required {...invalid('details')} />
          {err('details')}
        </label>
        <fieldset className="dd-sf-group">
          <legend>
            Drive type <span aria-hidden="true">*</span>
          </legend>
          <div className="dd-sf-chips">
            {SITE_DEVICES.map((d, i) => (
              <label key={d.value} className="dd-sf-chip">
                <input
                  type="radio"
                  name="device"
                  value={d.value}
                  checked={device === d.value}
                  onChange={() => setDevice(d.value)}
                  {...(i === 0 ? invalid('device') : {})}
                />
                <span>{d.label}</span>
              </label>
            ))}
          </div>
          {err('device')}
        </fieldset>

        <button type="submit" className="dd-btn dd-btn-primary is-block is-lg" disabled={sending}>
          {sending ? 'Sending…' : submitLabel}
        </button>
        {apiFailed && (
          <p role="alert" className="dd-sf-err">
            That didn&apos;t go through. Please try again, or call <a href={tel}>{phone}</a> or email{' '}
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
          </p>
        )}

        <p className="dd-sf-foot">
          Prefer to talk? Call <a href={tel}>{phone}</a>.{' '}
          {va ? 'Free evaluation. No data, no charge.' : 'Free evaluation at our lab. No data, no charge.'}
        </p>
      </form>
    );
  }

  return (
    <form ref={formRef} className="dd-sf" onSubmit={submit} noValidate aria-label={title}>
      <div className="dd-sf-head">
        <H>{title}</H>
        <span className="dd-sf-step">Step {step} of 2</span>
      </div>
      <div className="dd-sf-bar" aria-hidden="true">
        <span className="is-on" />
        <span className={step === 2 ? 'is-on' : ''} />
      </div>

      {/* Honeypot: hidden from people, filled by bots. */}
      <div className="dd-sr" aria-hidden="true">
        <label>
          Website
          <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {step === 1 ? (
        <>
          <fieldset className="dd-sf-group">
            <legend>
              What needs recovery? <span aria-hidden="true">*</span>
            </legend>
            <div className="dd-sf-options">
              {SITE_DEVICES.map((d, i) => (
                <label key={d.value} className="dd-sf-option">
                  <input
                    type="radio"
                    name="device"
                    value={d.value}
                    checked={device === d.value}
                    onChange={() => setDevice(d.value)}
                    {...(i === 0 ? invalid('device') : {})}
                  />
                  <span>{d.label}</span>
                </label>
              ))}
            </div>
            {err('device')}
          </fieldset>
          <fieldset className="dd-sf-group">
            <legend>
              What happened? <span className="dd-sf-hint">(optional, pick any)</span>
            </legend>
            <div className="dd-sf-chips">
              {SITE_SYMPTOMS.map((s) => (
                <label key={s} className="dd-sf-chip">
                  <input
                    type="checkbox"
                    name="symptoms"
                    value={s}
                    checked={symptoms.includes(s)}
                    onChange={(e) => setSymptoms((cur) => (e.target.checked ? [...cur, s] : cur.filter((x) => x !== s)))}
                  />
                  <span>{s}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <button type="submit" className="dd-btn dd-btn-primary is-block is-lg">
            Continue
          </button>
        </>
      ) : (
        <>
          <p className="dd-sf-summary">
            {device}
            {symptoms.length ? ` · ${symptoms.join(', ')}` : ''}{' '}
            <button type="button" className="dd-sf-link" onClick={() => setStep(1)}>
              Change
            </button>
          </p>
          <div className="dd-sf-grid">
            <label className="dd-sf-field">
              <span>
                First name <span aria-hidden="true">*</span>
              </span>
              <input name="firstname" autoComplete="given-name" value={firstname} onChange={(e) => setFirstname(e.target.value)} required {...invalid('firstname')} />
              {err('firstname')}
            </label>
            <label className="dd-sf-field">
              <span>Last name</span>
              <input name="lastname" autoComplete="family-name" value={lastname} onChange={(e) => setLastname(e.target.value)} />
            </label>
          </div>
          <label className="dd-sf-field">
            <span>
              Email <span aria-hidden="true">*</span>
            </span>
            <input type="email" name="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required {...invalid('email')} />
            {err('email')}
          </label>
          <div className="dd-sf-grid">
            <label className="dd-sf-field">
              <span>
                Phone <span aria-hidden="true">*</span>
              </span>
              <input type="tel" name="phone" autoComplete="tel" inputMode="tel" value={phoneValue} onChange={(e) => setPhoneValue(e.target.value)} required {...invalid('phone')} />
              {err('phone')}
            </label>
            <label className="dd-sf-field">
              <span>Your state</span>
              <select name="state" value={state} onChange={(e) => setState(e.target.value)}>
                <option value="">Choose…</option>
                {SITE_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="dd-sf-field">
            <span>
              Issue details {symptoms.length === 0 && <span aria-hidden="true">*</span>}
            </span>
            <textarea
              name="details"
              rows={3}
              placeholder="Device type, what failed, symptoms, when it happened, and how urgent this is."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              {...invalid('details')}
            />
            {err('details')}
          </label>
          <button type="submit" className="dd-btn dd-btn-primary is-block is-lg" disabled={sending}>
            {sending ? 'Sending…' : submitLabel}
          </button>
          {apiFailed && (
            <p role="alert" className="dd-sf-err">
              That didn&apos;t go through. Please try again, or call <a href={tel}>{phone}</a> or email{' '}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
            </p>
          )}
        </>
      )}

      <p className="dd-sf-foot">
        Prefer to talk? Call <a href={tel}>{phone}</a>.{' '}
        {va ? 'Free evaluation. No data, no charge.' : 'Free evaluation at our lab. No data, no charge.'}
      </p>
    </form>
  );
}
