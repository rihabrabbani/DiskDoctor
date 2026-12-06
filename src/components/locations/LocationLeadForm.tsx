import './locations.css';
import './location-form.css';
import SiteLeadForm from '@/components/forms/SiteLeadForm';
import { Container } from '@/components/ui/Section';
import { PRICING_STEPS } from '@/lp/trust';
import { INLINE_FORM_PAGES, LEAD_FORM_ID } from '@/data/inlineFormPages';

// The inline quote form right after the hero on /columbia-md and /tysons-va. R1.12: it is the site's own
// form (SiteLeadForm → the HubSpot CONTACT form); SEO v7 V2 had put the ad landing pages' form (the LP form)
// here by mistake. The free-evaluation buttons on these two pages still scroll to #free-evaluation.

export default function LocationLeadForm({ slug }: { slug: string }) {
  const page = INLINE_FORM_PAGES[slug];
  if (!page) return null;
  const va = page.serviceState === 'Virginia';
  return (
    <section id={LEAD_FORM_ID} className="dd-section is-grey is-flush loc-form-sec">
      <Container>
        <div className="loc-form-grid">
          <div className="loc-form-card">
            <SiteLeadForm title="Start your free evaluation" phone={page.phone} tel={page.tel} va={va} serviceState={va ? 'Virginia' : 'Maryland'} />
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
