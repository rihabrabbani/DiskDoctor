import type { ReactNode } from 'react';
import Icon from './Icon';

/** Warning box, e.g. "Stop using the drive". Copy comes from the page. */
export default function Callout({ title, children, headingLevel = 2 }: { title: ReactNode; children: ReactNode; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <aside className="dd-callout">
      <Icon name="warn" size={24} />
      <div>
        <H>{title}</H>
        {typeof children === 'string' ? <p>{children}</p> : children}
      </div>
    </aside>
  );
}
