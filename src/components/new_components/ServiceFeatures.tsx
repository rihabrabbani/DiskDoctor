import Section from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import '@/components/services/services.css';

interface ServiceFeaturesProps {
  features: string[];
  benefits: string[];
  detailedFeatures?: {
    title: string;
    description: string;
    icon: string;
  }[];
  detailedBenefits?: {
    title: string;
    description: string;
    metric: string;
  }[];
}

/**
 * "Why choose us": the service's features and benefits in two lined columns. The detailed lists are
 * shown when the data has them, the short lists otherwise (as before). Feature icons are emoji in the
 * data and are not shown.
 */
export default function ServiceFeatures({ features, benefits, detailedFeatures, detailedBenefits }: ServiceFeaturesProps) {
  return (
    <Section grey>
      <SectionHead
        eyebrow="Why choose us"
        title="Professional Excellence in Every Recovery"
        intro="Combining cutting-edge technology with years of expertise to deliver unmatched results"
      />
      <div className="dd-split">
        <div className="dd-svc-col">
          <div className="dd-svc-col-head">
            <h3>Service Features</h3>
            <p>Advanced technology and proven methods</p>
          </div>
          <ul className="dd-list">
            {detailedFeatures && detailedFeatures.length > 0
              ? detailedFeatures.map((feature) => (
                  <li key={feature.title}>
                    <h4>{feature.title}</h4>
                    <p>{feature.description}</p>
                  </li>
                ))
              : features.map((feature) => (
                  <li key={feature}>
                    <p className="dd-svc-plain">{feature}</p>
                  </li>
                ))}
          </ul>
        </div>
        <div className="dd-svc-col">
          <div className="dd-svc-col-head">
            <h3>Key Benefits</h3>
            <p>Why customers choose our services</p>
          </div>
          <ul className="dd-list">
            {detailedBenefits && detailedBenefits.length > 0
              ? detailedBenefits.map((benefit) => (
                  <li key={benefit.title}>
                    <div className="dd-svc-item-head">
                      <h4>{benefit.title}</h4>
                      {/* R1.6 content rules: no success rates or other percentage claims (allServices.ts metrics). */}
                      {!/\d\s?%/.test(benefit.metric) && <span className="dd-tag">{benefit.metric}</span>}
                    </div>
                    <p>{benefit.description}</p>
                  </li>
                ))
              : benefits.filter((benefit) => !/\d\s?%/.test(benefit)).map((benefit) => (
                  <li key={benefit}>
                    <p className="dd-svc-plain">{benefit}</p>
                  </li>
                ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
