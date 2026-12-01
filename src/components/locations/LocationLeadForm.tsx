import '@/components/lp/lp.css';
import './location-form.css';
import './locations.css';
import LpForm from '@/components/lp/LpForm';
import { Container } from '@/components/ui/Section';
import { PRICING_STEPS } from '@/lp/trust';
import { INLINE_FORM_PAGES, LEAD_FORM_ID } from '@/data/inlineFormPages';

// SEO v7, V2: the /lp 2-step form, unchanged (same HubSpot form, dd_ hidden fields, lp_form_* events,
// dd_lead handoff and /thank-you redirect), right after the hero on /columbia-md and /tysons-va.
// Only the section and the copy column are site-styled; everything inside .lp is the LP form as is.

export default function LocationLeadForm({ slug }: { slug: string }) {
  const page = INLINE_FORM_PAGES[slug];
  if (!page) return null;
  return (
    <section id={LEAD_FORM_ID} className="dd-section is-grey is-flush loc-form-sec">
      <Container>
        <div className="loc-form-grid">
          <div className="lp lp-embed loc-form-card">
            <LpForm
              variant={page.variant}
              phone={page.phone}
              tel={page.tel}
              mainLine={false}
              serviceState={page.serviceState}
            />
          </div>
          <div className="loc-form-copy">
            <h2 className="dd-h2">How the free evaluation works</h2>
            <ol className="loc-steps">
              {PRICING_STEPS.map((s, i) => (
                <li key={s.title}>
                  <span className="loc-step-num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>
                    <strong>{s.title}</strong>
                    <span>{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
