import type { ReactNode } from 'react';
import './site.css';
import { siteFont } from './font';

/**
 * Root of every site page (not the /lp pages): the .dd scope that carries the design tokens and the
 * site font. Header, page content and Footer go inside.
 */
export default function SiteRoot({ children }: { children: ReactNode }) {
  return (
    <div className={`dd ${siteFont.variable}`}>
      {children}
    </div>
  );
}
