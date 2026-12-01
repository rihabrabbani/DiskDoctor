import { Container } from '@/components/ui/Section';
import { Eyebrow } from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import Icon from '@/components/ui/Icon';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/site';
import { withoutEmoji } from './ServiceHero';
import '@/components/services/services.css';

interface ServiceCTAProps {
  ctaSection: {
    title: string;
    description: string;
    primaryButton: string;
    secondaryButton?: string;
    urgencyText?: string;
  };
}

/** Closing band with the service's own CTA copy and button labels (both go to /contact), and the phone. */
export default function ServiceCTA({ ctaSection }: ServiceCTAProps) {
  return (
    <section className="dd-cta dd-svc-cta" data-track-position="cta_band">
      <Container>
        <div className="dd-cta-inner">
          <div>
            {ctaSection.urgencyText && <Eyebrow>{withoutEmoji(ctaSection.urgencyText)}</Eyebrow>}
            <h2 className="dd-h2">{ctaSection.title}</h2>
            <p className="dd-lead">{ctaSection.description}</p>
            <ul className="dd-svc-ticks">
              <li>
                <Icon name="check" size={18} />
                No Data, No Charge
              </li>
              <li>
                <Icon name="check" size={18} />
                ISO 9001 Certified Lab
              </li>
              <li>
                <Icon name="check" size={18} />
                Certified Clean Room
              </li>
              <li>
                <Icon name="check" size={18} />
                95% Success Rate
              </li>
            </ul>
          </div>
          <div>
            <div className="dd-actions">
              <Button href="/contact" size="lg">
                {ctaSection.primaryButton}
              </Button>
              {ctaSection.secondaryButton && (
                <Button href="/contact" variant="outline" size="lg">
                  {ctaSection.secondaryButton}
                </Button>
              )}
            </div>
            <p className="dd-svc-cta-note">
              24/7 emergency line: <a href={PHONE_TEL}>{PHONE_DISPLAY}</a>
              <small>Form enquiries get a reply within one business day</small>
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
