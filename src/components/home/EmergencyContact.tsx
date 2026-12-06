import './home.css';
import { EMAIL, PHONE_DISPLAY, PHONE_TEL } from '@/lib/site';
import { Container } from '@/components/ui/Section';
import Button from '@/components/ui/Button';

const contactMethods: { title: string; value: string; href?: string }[] = [
  { title: '24/7 Emergency Line', value: PHONE_DISPLAY, href: PHONE_TEL },
  { title: 'Email Support', value: EMAIL, href: `mailto:${EMAIL}` },
  { title: 'Office Locations', value: 'Columbia, MD | Tysons, VA' },
];

// The closing band (same look as CtaBand), with this section's own copy, contact lines and id.
export default function EmergencyContact() {
  return (
    <section id="contact" className="dd-cta home-contact" data-track-position="cta_band">
      <Container>
        <div className="dd-cta-inner">
          <div>
            <h2 className="dd-h2">Need emergency data recovery? We answer 24/7.</h2>
            <p className="dd-lead">Power the device down and call us, or send the form for a free evaluation.</p>
          </div>
          <div className="dd-actions">
            <Button href="/contact" size="lg">
              Book a free evaluation
            </Button>
            <Button href={PHONE_TEL} variant="outline" size="lg" icon="phone">
              Call {PHONE_DISPLAY}
            </Button>
          </div>
        </div>
        <div className="home-contact-methods">
          {contactMethods.map((method) => (
            <div key={method.title}>
              <h3>{method.title}</h3>
              {method.href ? <a href={method.href}>{method.value}</a> : <p>{method.value}</p>}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
