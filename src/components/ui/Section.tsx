import type { ReactNode } from 'react';

export function Container({ children, narrow = false, className = '' }: { children: ReactNode; narrow?: boolean; className?: string }) {
  return <div className={`dd-container ${narrow ? 'is-narrow' : ''} ${className}`.trim()}>{children}</div>;
}

/**
 * A page section: white by default, `grey` for alternating ones. Sections are separated by a 1px line;
 * `flush` drops it (e.g. a grey section after the hero).
 */
export default function Section({
  children,
  grey = false,
  tight = false,
  flush = false,
  narrow = false,
  id,
  label,
  className = '',
  trackPosition,
}: {
  children: ReactNode;
  grey?: boolean;
  tight?: boolean;
  flush?: boolean;
  narrow?: boolean;
  id?: string;
  /** aria-label when the section has no visible heading. */
  label?: string;
  className?: string;
  trackPosition?: string;
}) {
  const cls = ['dd-section', grey && 'is-grey', tight && 'is-tight', flush && 'is-flush', className].filter(Boolean).join(' ');
  return (
    <section id={id} className={cls} aria-label={label} data-track-position={trackPosition}>
      <Container narrow={narrow}>{children}</Container>
    </section>
  );
}
