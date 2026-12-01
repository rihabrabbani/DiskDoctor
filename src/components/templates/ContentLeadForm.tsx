import '@/components/lp/lp.css';
import './templates.css';
import LpForm from '@/components/lp/LpForm';

// R1.7: the landing pages' 2-step quote form, unchanged (same HubSpot form, dd_ hidden fields, lp_form_*
// events, /thank-you), as on /columbia-md and /tysons-va. The variant (content-md / content-va in
// src/data/inlineFormPages.ts) is what /api/lp-lead accepts and what HubSpot records as dd_lp_variant.
export default function ContentLeadForm({
  variant,
  phone,
  tel,
  serviceState,
}: {
  variant: string;
  phone: string;
  tel: string;
  serviceState: string;
}) {
  return (
    <div id="free-evaluation" className="lp lp-embed dd-topic-form">
      <LpForm variant={variant} phone={phone} tel={tel} mainLine={false} serviceState={serviceState} />
    </div>
  );
}
