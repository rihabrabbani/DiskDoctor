import Section from '@/components/ui/Section';
import { Eyebrow, SectionHead } from '@/components/ui/Heading';
import ProcessSteps from '@/components/ui/ProcessSteps';
import '@/components/services/services.css';

interface ServiceProcessProps {
  process: {
    title: string;
    steps: string[];
    detailedSteps?: {
      title: string;
      description: string;
      duration: string;
      icon: string;
    }[];
  };
  additionalContent?: {
    title: string;
    description: string;
    image?: string;
  };
}

/**
 * The service's process as numbered steps, then the "industry expertise" note. Step durations are not
 * shown: the only turnaround times we may state are 24–48 hours (logical) and 3–7 days (physical).
 * The step icons (emoji) and the additional-content image (an Unsplash stock photo) are not shown.
 */
export default function ServiceProcess({ process, additionalContent }: ServiceProcessProps) {
  const detailed = process.detailedSteps && process.detailedSteps.length > 0;
  const steps = detailed
    ? process.detailedSteps!.map((step) => ({ title: step.title, text: step.description || null }))
    : process.steps.map((step) => ({ title: step, text: null }));

  return (
    <Section>
      <SectionHead
        eyebrow="Proven methodology"
        title={`Our ${process.title}`}
        intro="We follow industry-leading standards to ensure the highest success rate in data recovery"
      />
      <ProcessSteps steps={steps} />

      {additionalContent && (
        <div className="dd-svc-extra dd-split">
          <div>
            <Eyebrow>Industry expertise</Eyebrow>
            <h3>{additionalContent.title}</h3>
          </div>
          <p className="dd-lead">{additionalContent.description}</p>
        </div>
      )}
    </Section>
  );
}
