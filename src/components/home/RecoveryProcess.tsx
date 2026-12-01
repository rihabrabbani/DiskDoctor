import './home.css';
import { recoverySteps } from '@/data/services';
import Section from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import ProcessSteps from '@/components/ui/ProcessSteps';
import PhotoFigure from '@/components/ui/PhotoFigure';

// The steps and their photos come from recoverySteps (src/data/services.ts): P11 → P2 → P6 → P12.
const steps = recoverySteps.map((s) => ({ title: s.title, text: s.description, photo: s.photo }));

export default function RecoveryProcess() {
  return (
    <Section id="how-it-works">
      <SectionHead title="How it works" intro="Free evaluation, a fixed quote before any paid work, and no data, no charge." />
      <ProcessSteps steps={steps} />

      {/* Lab-at-work strip (P13, P18, P19): no names, no headshots. */}
      <div className="home-lab-strip">
        <PhotoFigure code="P13" sizes="(min-width: 760px) 38vw, 100vw" aspect="4 / 5" />
        <PhotoFigure code="P18" sizes="(min-width: 760px) 60vw, 100vw" aspect="16 / 9" />
        <PhotoFigure code="P19" sizes="(min-width: 760px) 60vw, 100vw" aspect="16 / 9" />
      </div>
    </Section>
  );
}
