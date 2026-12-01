import './locations.css';
import { LocationData, isVirginia } from '@/data/locations';
import Section from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import Icon from '@/components/ui/Icon';
import { telHref } from '@/lib/site';

interface LocationTrustSignalsProps {
  location: LocationData;
}

const trustSignals = [
  {
    title: '35+ Years Experience',
    description: 'Recovering data since 1991',
    highlight: '35+',
  },
  {
    title: '15,000+ Cases Recovered',
    description: 'Hard drives, SSDs, RAID arrays and servers',
    highlight: '15,000+',
  },
  {
    title: 'Cleanroom imaging',
    description: 'Open-drive work is done in a controlled lab, not on a shop counter',
    highlight: 'Lab',
  },
  {
    title: '95% Success Rate',
    description: 'Industry-leading recovery success rate',
    highlight: '95%',
  },
];

// Virginia pages (and the Tysons office page) never say where the recovery is done.
const officeSignal = {
  title: 'Free evaluation',
  description: 'No data, no charge on the recovery fee',
  highlight: 'Free',
};

const certifications = ['Free evaluation', 'No data, no charge', 'Columbia MD laboratory', 'Tysons office'];

const features = [
  'Free initial consultation and diagnosis',
  'No data, no charge guarantee policy',
  'Secure chain of custody procedures',
  '24/7 emergency line: (410) 937-7332',
  'All major device types supported',
  'Confidentiality agreements available',
];

export default function LocationTrustSignals({ location }: LocationTrustSignalsProps) {
  const va = isVirginia(location);
  const phone = location.officePhone ?? location.phone;
  return (
    <Section>
      <SectionHead
        title={`Why ${location.city} Trusts Disk Doctor`}
        intro={`${location.fullName} businesses and residents choose us for our proven track record, advanced technology, and commitment to data security.`}
      />

      <div className="dd-grid is-4">
        {trustSignals
          .map((signal) => (va && signal.highlight === 'Lab' ? officeSignal : signal))
          .map((signal) => (
            <div key={signal.title} className="dd-cell">
              <span className="loc-stat">{signal.highlight}</span>
              <h3>{signal.title}</h3>
              <p>{signal.description}</p>
            </div>
          ))}
      </div>

      {/* A Columbia review, so not on Virginia pages (they show Tysons reviews only). */}
      {!va && (
        <p className="loc-angi">
          <strong>Public Angi review</strong>
          <span>Frank O. · Feb 2019 · 5.0 from 1 Angi review on-page</span>
        </p>
      )}

      <div className="dd-split loc-trust-split">
        <div>
          <h3 className="dd-h3">What Makes Us Different in {location.city}</h3>
          <ul className="dd-ticks">
            {features.map((f) => f.replace('(410) 937-7332', location.phone)).map((feature) => (
              <li key={feature}>
                <Icon name="check" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="dd-h3">Certified &amp; Trusted</h3>
          <ul className="dd-tags">
            {certifications
              // Virginia pages never say where the recovery is done.
              .filter((cert) => !(va && cert === 'Columbia MD laboratory'))
              .map((cert) => (
                <li key={cert} className="dd-tag">
                  {cert}
                </li>
              ))}
          </ul>
        </div>
      </div>

      {/* Local emphasis */}
      <div className="loc-band" data-track-position="cta_band">
        <div>
          <h3 className="dd-h3">Local Data Recovery Experts Serving {location.fullName}</h3>
          <p>
            As{' '}
            {location.isHeadOffice
              ? 'our head office location'
              : location.isTysonsOffice
                ? 'our Virginia office'
                : 'a trusted service area'}
            , we understand the unique data recovery needs of {location.city} businesses and residents.
          </p>
        </div>
        <Button href={telHref(phone)} variant="ink" size="lg" icon="phone">
          Get Expert Help: {phone}
        </Button>
      </div>
    </Section>
  );
}
