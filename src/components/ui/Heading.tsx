import type { ReactNode } from 'react';

type Level = 1 | 2 | 3 | 4;

/** Headings keep their document level (h1–h4) and take a visual size separately. */
export default function Heading({
  level = 2,
  size,
  children,
  id,
  className = '',
}: {
  level?: Level;
  size?: Level;
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4';
  return (
    <Tag id={id} className={`dd-h${size ?? level} ${className}`.trim()}>
      {children}
    </Tag>
  );
}

/** Small uppercase label above a heading. Plain text: it must not look like a link. */
export function Eyebrow({ children, red = false }: { children: ReactNode; red?: boolean }) {
  return <span className={`dd-eyebrow ${red ? 'is-red' : ''}`.trim()}>{children}</span>;
}

/** Intro paragraph under a heading. */
export function Lead({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`dd-lead ${className}`.trim()}>{children}</p>;
}

/** Eyebrow + heading + optional intro, as the head of a section. */
export function SectionHead({
  eyebrow,
  title,
  intro,
  level = 2,
  id,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  level?: Level;
  id?: string;
}) {
  return (
    <div className="dd-section-head">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Heading level={level} size={2} id={id}>
        {title}
      </Heading>
      {intro && (typeof intro === 'string' ? <Lead className="mt-5">{intro}</Lead> : <div className="dd-lead mt-5">{intro}</div>)}
    </div>
  );
}
