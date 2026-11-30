import '@/components/lp/lp.css';
import './location-form.css';
import LpForm from '@/components/lp/LpForm';
import { PRICING_STEPS } from '@/lp/trust';
import { INLINE_FORM_PAGES, LEAD_FORM_ID } from '@/data/inlineFormPages';

// SEO v7, V2: the /lp 2-step form, unchanged (same HubSpot form, dd_ hidden fields, lp_form_* events,
// dd_lead handoff and /thank-you redirect), right after the hero on /columbia-md and /tysons-va.

export default function LocationLeadForm({ slug }: { slug: string }) {
  const page = INLINE_FORM_PAGES[slug];
  if (!page) return null;
  return (
    <section id={LEAD_FORM_ID} className="loc-form-sec py-12 md:py-16 bg-[var(--color-surface-200)] border-b border-[var(--color-border)]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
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
            <h2 className="text-2xl md:text-3xl font-bold text-[var(--color-text-primary)] mb-6">How the free evaluation works</h2>
            <ol className="space-y-5">
              {PRICING_STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="flex-none inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary)] text-[var(--color-text-inverse)] font-bold">
                    {i + 1}
                  </span>
                  <span>
                    <strong className="block text-[var(--color-text-primary)]">{s.title}</strong>
                    <span className="text-[var(--color-text-secondary)]">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
