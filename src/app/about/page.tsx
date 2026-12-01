import type { Metadata } from 'next';
import Link from 'next/link';
import { COLUMBIA_ADDRESS, PHONE_DISPLAY, PHONE_TEL, SITE_URL, TYSONS_ADDRESS } from '@/lib/site';
import TeamSection from '@/components/about/TeamSection';
import { teamPersonSchema } from '@/data/team';
import PageShell from '@/components/ui/PageShell';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import PhotoFigure from '@/components/ui/PhotoFigure';
import Button from '@/components/ui/Button';
import { RatingLine } from '@/components/ui/Review';

export const metadata: Metadata = {
  title: {
    absolute: 'About the Columbia MD Lab | Disk Doctors',
  },
  description:
    'DiskDoctor runs an ISO 9001 certified lab at 10015 Old Columbia Rd, Columbia, MD, and an office in Tysons, VA. Recovering data since 1991.',
  alternates: { canonical: `${SITE_URL}/about` },
};

export default function AboutPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={[{ name: 'About', href: '/about' }]}
        title="About DiskDoctor Data Recovery"
        wideTitle
        intro={
          // R1.6: "and a 95% success rate" removed (content rules: no success rates).
          <p className="dd-lead">
            This website is the Columbia, Maryland and Tysons, Virginia operation at {COLUMBIA_ADDRESS}. We recover failed hard
            drives, SSDs, RAID arrays, NAS units and servers. The laboratory has been doing that work since 1991: 35+ years and
            15,000+ cases recovered.
          </p>
        }
        note={<RatingLine />}
        aside={<PhotoFigure code="P16" sizes="(min-width: 960px) 42vw, 100vw" aspect="4 / 3" priority />}
      />

      <Section flush>
        <div className="dd-split is-wide-left">
          <div className="dd-prose">
            <p>The Columbia lab is ISO 9001 certified, and open-drive work is done in its clean room.</p>
            <p>
              Head office and recovery lab: {COLUMBIA_ADDRESS}. Walk-in weekdays 8:30 a.m.–5:00 p.m. 24/7 emergency line:{' '}
              <a href={PHONE_TEL}>{PHONE_DISPLAY}</a>. Tysons: {TYSONS_ADDRESS}, an office open for walk-ins Monday to Friday,
              9 a.m.–5 p.m. Recovery work is performed in the Columbia lab.
            </p>
            <p>
              We do not run extra storefronts in Baltimore, Washington DC, Rockville, or the other cities listed on this site.
              Those pages are service areas for the same lab. This site is how you reach this lab.
            </p>
            <p>
              Process: power the device down, drop it off or ship it, free evaluation, fixed quote before paid work, clone first,
              return files on new media. No data, no charge on the recovery fee if we cannot retrieve what you need.
              Confidentiality and chain-of-custody are available for legal and medical media.
            </p>
          </div>
          <PhotoFigure code="P23" sizes="(min-width: 960px) 36vw, 100vw" aspect="3 / 4" />
        </div>
      </Section>

      <TeamSection />

      <Section grey>
        <div className="dd-split">
          <PhotoFigure code="P2" sizes="(min-width: 960px) 45vw, 100vw" />
          <div>
            <p className="dd-lead">
              <Link href="/contact">Request a free evaluation</Link> or see <Link href="/locations">locations</Link>.
            </p>
            <div className="dd-actions mt-8">
              <Button href="/contact" size="lg">
                Get a free quote
              </Button>
              <Button href={PHONE_TEL} variant="outline" size="lg" icon="phone">
                {PHONE_DISPLAY}
              </Button>
            </div>
          </div>
        </div>
      </Section>

      {/* SEO change list v6, T2: Person schema for the team, on /about only. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(teamPersonSchema) }} />
    </PageShell>
  );
}
