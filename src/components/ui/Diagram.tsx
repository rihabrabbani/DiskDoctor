import type { ReactNode } from 'react';

/**
 * Slot for one inline SVG diagram (server-rendered, scales with the column, no image request).
 * Pass the <svg> as children; give it a <title> for screen readers.
 */
export default function Diagram({ children, caption }: { children: ReactNode; caption?: ReactNode }) {
  return (
    <figure className="dd-diagram">
      {children}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
