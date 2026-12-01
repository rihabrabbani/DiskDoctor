import type { ReactNode } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SiteRoot from './SiteRoot';

/** Every site page (not /lp): the .dd root, header, <main id="main">, footer (+ mobile sticky bar). */
export default function PageShell({ children }: { children: ReactNode }) {
  return (
    <SiteRoot>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </SiteRoot>
  );
}
