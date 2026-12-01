import type { Metadata } from 'next';
import PageShell from '@/components/ui/PageShell';
import PageHero from '@/components/ui/PageHero';
import { Container } from '@/components/ui/Section';
import { EMAIL, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms for DiskDoctor Data Recovery evaluations and recovery work.',
  alternates: { canonical: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <PageShell>
      <PageHero crumbs={[{ name: 'Terms of Service', href: '/terms' }]} title="Terms of Service" />
      <section className="dd-section is-flush">
        <Container>
          <div className="dd-prose">
        <p>
          Evaluation is free. Paid recovery work proceeds only after you accept a quote. “No data, no
          charge” means no recovery fee if we cannot retrieve the files specified in that quote. Shipping
          to and from our lab is free, and the return drive for your data is included in your fixed
          quote.
        </p>
        <p>
          You warrant that you have the right to authorize recovery of the device you send. We may refuse
          jobs that appear stolen or that would require bypassing account locks we are not permitted to
          bypass.
        </p>
        <p>
          Maryland law governs. Contact {EMAIL} for questions.
        </p>
          </div>
        </Container>
      </section>
    </PageShell>
  );
}
