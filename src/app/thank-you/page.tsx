import type { Metadata } from 'next';
import Link from 'next/link';
import LpPrepare from '@/components/lp/LpPrepare';
import PageShell from '@/components/ui/PageShell';
import { Container } from '@/components/ui/Section';
import Callout from '@/components/ui/Callout';
import ThankYouPhone from '@/components/forms/ThankYouPhone';

export const metadata: Metadata = {
  title: 'Thank You',
  description: 'Your free data recovery evaluation request has been received.',
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

// Light, like the landing pages the ad visitors come from (the whole site is light since R1.3).
export default function ThankYouPage() {
  return (
    <PageShell>
      <section className="dd-hero">
        <Container narrow>
          <h1 className="dd-h1 is-wide">Thanks, we&apos;ve got your request.</h1>
          <p className="dd-lead mt-6">
            A DiskDoctor specialist will reply within one business day. If your data is urgent, our emergency line is
            answered 24/7: <ThankYouPhone />.
          </p>
          <div className="mt-8">
            {/* Only after a landing-page lead: optional urgency and files-needed questions. */}
            <LpPrepare />
          </div>
          <div className="mt-8">
            <Callout title="While you wait:" headingLevel={2}>
              Power the device down. Don&apos;t run CHKDSK, Disk Utility First Aid or a RAID rebuild, and keep failed drives in
              the order they came out of the array.
            </Callout>
          </div>
          <p className="mt-10">
            <Link href="/" className="dd-link">
              Back to the homepage <span aria-hidden="true">→</span>
            </Link>
          </p>
        </Container>
      </section>
    </PageShell>
  );
}
