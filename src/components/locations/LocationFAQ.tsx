import './locations.css';
import { LocationData } from '@/data/locations';
import Section from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import Faq from '@/components/ui/Faq';
import { telHref } from '@/lib/site';

interface LocationFAQProps {
  location: LocationData;
  faqs: { question: string; answer: string }[];
}

// The FAQPage JSON-LD for these answers is output by the page itself (faqSchema), so no schema here.
export default function LocationFAQ({ location, faqs }: LocationFAQProps) {
  const phone = location.officePhone ?? location.phone;
  return (
    <Section>
      <div className="dd-split is-wide-right">
        <div className="loc-faq-side">
          <SectionHead
            title="Frequently Asked Questions"
            intro={`Common questions about data recovery services in ${location.fullName} and how we can help you.`}
          />
          <div className="loc-faq-cta" data-track-position="cta_band">
            <h3 className="dd-h3">Have Questions About Data Recovery in {location.city}?</h3>
            <p>
              Our {location.fullName} data recovery experts are here to answer your questions and help with your
              specific situation.
            </p>
            <div className="dd-actions">
              <Button href={telHref(phone)} variant="ink" icon="phone">
                Call {phone}
              </Button>
              <Button href="/contact" variant="outline">
                Get Expert Consultation
              </Button>
            </div>
            <p className="dd-small dd-muted">Free consultation • No obligation • Expert advice</p>
          </div>
        </div>
        <div>
          <Faq items={faqs} open />
        </div>
      </div>

      {/* Local keywords for SEO */}
      <p className="loc-keywords">
        <strong>Professional data recovery services in {location.fullName}</strong> - Serving{' '}
        {location.nearbyAreas.slice(0, 4).join(', ')} and surrounding areas. Specializing in hard drive recovery, SSD
        data recovery, RAID reconstruction, server recovery, and emergency data recovery services.
        {location.isHeadOffice && ' Our head office lab has a certified clean room.'}
      </p>
    </Section>
  );
}
