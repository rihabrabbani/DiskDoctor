import type { ReactNode } from 'react';
import type { LabPhotoCode } from '@/data/labPhotos';
import PhotoFigure from './PhotoFigure';

export type Step = { title: string; text: ReactNode; photo?: LabPhotoCode };

/**
 * The numbered process (intake → imaging → return), each step with its real lab photo. Copy comes from
 * the page's data. `va`: Virginia pages never show lab photos (only the Tysons interior), so photos are
 * dropped there whatever the steps say (except P24, the Tysons office).
 */
export default function ProcessSteps({ steps, va = false, headingLevel = 3 }: { steps: Step[]; va?: boolean; headingLevel?: 3 | 4 }) {
  const H = `h${headingLevel}` as 'h3' | 'h4';
  const cols = steps.length === 4 ? 'is-4' : steps.length === 3 ? 'is-3' : '';
  return (
    <ol className={`dd-steps ${cols}`.trim()}>
      {steps.map((s) => (
        <li key={s.title} className="dd-step">
          {s.photo && (!va || s.photo === 'P24') && <PhotoFigure code={s.photo} sizes="(min-width: 900px) 30vw, 100vw" aspect="4 / 3" caption={false} />}
          <span className="dd-step-num" aria-hidden="true" />
          <H>{s.title}</H>
          {typeof s.text === 'string' ? <p>{s.text}</p> : s.text}
        </li>
      ))}
    </ol>
  );
}
