import './locations.css';
import { LocationData } from '@/data/locations';
import SiteLeadForm from '@/components/forms/SiteLeadForm';
import { isVirginia } from '@/data/locations';
import { Container } from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import { EMAIL, telHref } from '@/lib/site';

interface LocationContactProps {
  location: LocationData;
  /** Set on pages with the inline form (SEO v7): this card links to it instead of a second form. */
  formHref?: string;
}

export default function LocationContact({ location, formHref }: LocationContactProps) {
  return (
    <>
      <section id="contact" data-track-position="form_intro" className="dd-section is-grey">
        <Container>
          <SectionHead
            title={`Contact Our ${location.city} Data Recovery Team`}
            intro={`Get immediate help from our ${location.fullName} data recovery specialists. We're here to help you recover your valuable data quickly and securely.`}
          />

          <div className="dd-split">
            {/* Contact information */}
            <div>
              <h3 className="dd-h3">Get in Touch</h3>
              <div className="loc-contact">
                <div>
                  <h4>Call for Immediate Help</h4>
                  <a href={telHref(location.phone)} className="loc-contact-big">
                    {location.phone}
                  </a>
                  <p className="dd-small dd-muted">24/7 Emergency Service Available</p>
                </div>

                <div>
                  <h4>Email Us</h4>
                  <a href={`mailto:${EMAIL}`} className="loc-contact-email">
                    {EMAIL}
                  </a>
                  <p className="dd-small dd-muted">We reply within one business day</p>
                </div>

                <div>
                  <h4>
                    {location.isHeadOffice
                      ? 'Head Office Location'
                      : location.address.startsWith('Serving')
                        ? 'Service Area'
                        : 'Office Location'}
                  </h4>
                  <p>{location.address}</p>
                  {location.officePhone && location.officePhone !== location.phone && (
                    <p>
                      Office: <a href={telHref(location.officePhone)}>{location.officePhone}</a>
                    </p>
                  )}
                  {location.isTysonsOffice && <p className="dd-small loc-strong">Walk-ins welcome</p>}
                  {location.isHeadOffice && (
                    <p className="dd-small dd-muted">Serving {location.city} and surrounding areas</p>
                  )}
                </div>

                <div>
                  <h4>Business Hours</h4>
                  <dl className="loc-hours">
                    <div>
                      <dt>Monday - Friday:</dt>
                      <dd>{location.isTysonsOffice ? '9:00 AM - 5:00 PM' : '8:30 AM - 5:00 PM'}</dd>
                    </div>
                    <div>
                      <dt>Emergency Service:</dt>
                      <dd>
                        <a href={telHref(location.phone)}>24/7: {location.phone}</a>
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>

            {/* Free evaluation */}
            <div className="dd-form-card loc-contact-form">
              <h3 className="dd-h3">Get Your Free Evaluation</h3>
              {formHref ? (
                <>
                  <p>Tell us what failed in two quick steps. We reply within one business day.</p>
                  <div className="dd-actions">
                    <Button href={formHref} size="lg">
                      Start your free evaluation
                    </Button>
                  </div>
                  <p className="dd-small dd-muted">Emergencies: call our 24/7 line.</p>
                </>
              ) : (
                <>
                  <SiteLeadForm
                    headingLevel={3}
                    serviceState={location.state === 'Virginia' ? 'Virginia' : location.state === 'DC' ? 'Washington, DC' : 'Maryland'}
                    {...(isVirginia(location) ? { va: true, phone: location.phone, tel: telHref(location.phone) } : {})}
                  />
                  <p className="dd-small dd-muted">We reply within one business day. Emergencies: call our 24/7 line.</p>
                </>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* Emergency CTA */}
      <section className="dd-section is-tight" data-track-position="cta_band">
        <Container>
          <div className="loc-band is-end">
            <div>
              <h3 className="dd-h2">Emergency Data Recovery in {location.city}?</h3>
              <p className="dd-lead">
                Don&apos;t wait! The sooner you contact us, the better your chances of successful data recovery.
              </p>
            </div>
            <Button href={telHref(location.phone)} variant="ink" size="lg" icon="phone">
              Call Emergency Line: {location.phone}
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
