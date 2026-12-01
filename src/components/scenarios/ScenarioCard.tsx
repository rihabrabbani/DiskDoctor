import { ArrowLink } from '@/components/ui/Button';
import { SCENARIO_LABEL, type Scenario } from '@/data/scenarios';
import '@/components/services/services.css';

// Full scenario block for service pages. The example label is part of the block, as spec P1-7 requires.
export default function ScenarioCard({ scenario }: { scenario: Scenario }) {
  return (
    <article className="dd-scenario">
      <p className="dd-scenario-label">{SCENARIO_LABEL}</p>
      <h3>{scenario.title}</h3>
      <p>{scenario.situation}</p>
      <p>
        <strong>How we handle it:</strong> {scenario.howWeHandleIt}
      </p>
      <p>
        <strong>Lesson:</strong> {scenario.lesson}
      </p>
      <p className="dd-scenario-links">
        {scenario.links.map((link) => (
          <ArrowLink key={link.href} href={link.href}>
            {link.label}
          </ArrowLink>
        ))}
      </p>
    </article>
  );
}
