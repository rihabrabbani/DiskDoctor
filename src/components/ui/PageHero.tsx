import type { ReactNode } from 'react';
import Breadcrumbs, { type Crumb } from './Breadcrumbs';
import { Container } from './Section';
import { Eyebrow } from './Heading';

/**
 * The top of every page below the homepage: breadcrumbs, eyebrow, H1, intro and actions on the left,
 * an optional aside (photo, form, office card) on the right.
 */
export default function PageHero({
  crumbs,
  eyebrow,
  title,
  intro,
  actions,
  note,
  aside,
  grey = false,
  wideTitle = false,
  crumbSchema = true,
}: {
  crumbs: Crumb[];
  eyebrow?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  actions?: ReactNode;
  note?: ReactNode;
  aside?: ReactNode;
  grey?: boolean;
  wideTitle?: boolean;
  /** false when the page already outputs its own BreadcrumbList JSON-LD. */
  crumbSchema?: boolean;
}) {
  return (
    <section className={`dd-hero ${grey ? 'is-grey' : ''}`.trim()} data-track-position="hero">
      <Container>
        <Breadcrumbs items={crumbs} schema={crumbSchema} />
        <div className={`dd-hero-grid ${aside ? 'has-aside' : ''}`.trim()}>
          <div>
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h1 className={`dd-h1 ${wideTitle ? 'is-wide' : ''}`.trim()}>{title}</h1>
            {intro && (typeof intro === 'string' ? <p className="dd-lead">{intro}</p> : intro)}
            {actions && <div className="dd-actions">{actions}</div>}
            {note && <div className="dd-hero-note">{note}</div>}
          </div>
          {aside && <div>{aside}</div>}
        </div>
      </Container>
    </section>
  );
}
