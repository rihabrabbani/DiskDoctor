import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteRoot from '@/components/ui/SiteRoot';
import Section, { Container } from '@/components/ui/Section';
import Heading, { Eyebrow, Lead, SectionHead } from '@/components/ui/Heading';
import Button, { ArrowLink } from '@/components/ui/Button';
import PageHero from '@/components/ui/PageHero';
import PhotoFigure from '@/components/ui/PhotoFigure';
import Faq from '@/components/ui/Faq';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import ProcessSteps from '@/components/ui/ProcessSteps';
import OfficeCard, { office } from '@/components/ui/OfficeCard';
import CtaBand from '@/components/ui/CtaBand';
import Callout from '@/components/ui/Callout';
import Diagram from '@/components/ui/Diagram';
import { RatingLine, ReviewCard, ReviewGrid, fromReviewCase, trustReview, type Review } from '@/components/ui/Review';
import { recoverySteps } from '@/data/services';
import { reviewCases } from '@/data/reviewCases';
import { LAB_PHOTOS, type LabPhotoCode } from '@/data/labPhotos';
import { locationCopy } from '@/data/locationCopy';
import type { LabPhotoCode as Code } from '@/data/labPhotos';

// R1.4: every design-system component on one page. Development only: a 404 in production builds,
// noindex, and never in the sitemap.
export const metadata: Metadata = { title: 'UI kit (dev only)', robots: { index: false, follow: false } };

const steps = recoverySteps.map((s) => ({ title: s.title, text: s.description, photo: s.photo as Code }));
const columbia = locationCopy['columbia-md'];

export default function DevUiPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  const reviews = ['C1', 'C2', 'C3'].map(trustReview).filter(Boolean) as Review[];
  return (
    <SiteRoot>
      <PageHero
        crumbs={[{ name: 'Dev', href: '/dev/ui' }, { name: 'UI kit', href: '/dev/ui' }]}
        crumbSchema={false}
        eyebrow="Design system · R1.4"
        title="Data recovery from a lab you can visit"
        intro={columbia.directAnswer}
        actions={
          <>
            <Button href="/contact" size="lg">Get a free quote</Button>
            <Button href="tel:+14109377332" variant="outline" size="lg" icon="phone">(410) 937-7332</Button>
          </>
        }
        note={<RatingLine />}
        aside={<PhotoFigure code="P1" sizes="(min-width: 960px) 45vw, 100vw" aspect="4 / 5" priority />}
      />

      <Section>
        <SectionHead eyebrow="Type" title="Big, calm type" intro="Headings use --font-display (Geist today). Body copy sits at about 68 characters a line." />
        <div className="dd-stack">
          <Heading level={1}>H1 Data recovery in Columbia, MD</Heading>
          <Heading level={2}>H2 What happens to your drive</Heading>
          <Heading level={3}>H3 Clicking hard drives</Heading>
          <Heading level={4}>H4 Small heading</Heading>
          <Lead>{columbia.heroDescription}</Lead>
          <div className="dd-prose">
            <p>{columbia.paragraphs[0]}</p>
            <ul>
              <li>Power the device down.</li>
              <li>Do not run CHKDSK, Disk Utility, or RAID rebuilds.</li>
            </ul>
            <blockquote><p>Behind every failed storage device lies potentially irreplaceable information.</p><p>Shahid Khan, Chief Engineer</p></blockquote>
          </div>
          <Eyebrow red>Eyebrow in red</Eyebrow>
        </div>
      </Section>

      <Section grey>
        <SectionHead eyebrow="Buttons" title="One red action per screen" />
        <div className="dd-actions">
          <Button href="/contact">Get a free quote</Button>
          <Button href="tel:+14109377332" variant="ink" icon="phone">(410) 937-7332</Button>
          <Button href="/mail-in-data-recovery" variant="outline">Ship your drive</Button>
          <Button href="/locations" variant="ghost">All locations</Button>
          <ArrowLink href="/services/hard-drive-recovery">Hard drive recovery</ArrowLink>
        </div>
        <div className="dd-actions mt-6">
          <Button href="/contact" size="sm">Small</Button>
          <Button href="/contact" size="lg">Large</Button>
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="Breadcrumbs" title="Every page below the homepage" />
        <Breadcrumbs schema={false} items={[{ name: 'Services', href: '/services' }, { name: 'Hard drive recovery', href: '/services/hard-drive-recovery' }]} />
      </Section>

      <Section grey>
        <SectionHead eyebrow="Reviews" title="Verbatim, with a way to check" intro={<RatingLine />} />
        {reviews[0] && <ReviewCard review={reviews[0]} feature />}
        <div className="mt-6">
          <ReviewGrid reviews={reviews} />
        </div>
        <div className="mt-6">
          <ReviewGrid columns={2} reviews={[fromReviewCase(reviewCases.R1), fromReviewCase(reviewCases.R2)]} />
        </div>
        <div className="mt-6"><RatingLine profile="tysons" /></div>
      </Section>

      <Section>
        <SectionHead eyebrow="Process" title="Intake, imaging, return" />
        <ProcessSteps steps={steps} />
        <div className="mt-12">
          <ProcessSteps steps={steps.slice(0, 3)} va />
        </div>
      </Section>

      <Section grey>
        <SectionHead eyebrow="Offices" title="Both head offices" />
        <div className="dd-offices is-2">
          <OfficeCard data={office('columbia-md')} />
          <OfficeCard data={office('tysons-va')} />
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="Callout" title="Stop using the drive" />
        <Callout title="Stop using the drive">
          <ul>
            <li>Power the device down.</li>
            <li>Do not run CHKDSK, Disk Utility, or RAID rebuilds.</li>
          </ul>
        </Callout>
      </Section>

      <Section grey>
        <SectionHead eyebrow="FAQ" title="Answers are in the HTML" />
        <Faq items={columbia.faqs.slice(0, 4).map((f) => ({ question: f.question, answer: f.answer }))} />
      </Section>

      <Section>
        <SectionHead eyebrow="Photos" title="Real photos, large" />
        <div className="dd-split">
          <PhotoFigure code="P16" sizes="(min-width: 960px) 50vw, 100vw" />
          <PhotoFigure code="P16" va sizes="(min-width: 960px) 50vw, 100vw" />
        </div>
        <div className="dd-grid is-4 mt-10">
          {(Object.keys(LAB_PHOTOS) as LabPhotoCode[]).map((code) => (
            <div key={code} className="dd-cell">
              <PhotoFigure code={code} sizes="25vw" aspect="1 / 1" />
              <span className="dd-small dd-muted">{code}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section grey>
        <SectionHead eyebrow="Diagram slot" title="One inline SVG per page" />
        <Diagram caption="Example: the clone is made first; recovery runs on the clone.">
          <svg viewBox="0 0 640 140" role="img">
            <title>Original drive to clone to recovered files</title>
            <g fill="none" stroke="#111827" strokeWidth="1.5">
              <rect x="10" y="40" width="150" height="60" rx="10" />
              <rect x="245" y="40" width="150" height="60" rx="10" />
              <rect x="480" y="40" width="150" height="60" rx="10" />
              <path d="M165 70h70M400 70h70" stroke="#b92d1a" />
            </g>
            <g fontFamily="inherit" fontSize="15" fill="#111827" textAnchor="middle">
              <text x="85" y="75">Original</text>
              <text x="320" y="75">Clone</text>
              <text x="555" y="75">Your files</text>
            </g>
          </svg>
        </Diagram>
      </Section>

      <Section>
        <SectionHead eyebrow="Cards" title="Flat grid, 1px lines" />
        <div className="dd-grid is-3">
          {['Hard drive recovery', 'SSD recovery', 'RAID recovery'].map((t) => (
            <Link key={t} className="dd-cell is-link" href="/services">
              <h3>{t}</h3>
              <p>{columbia.heroDescription}</p>
              <span className="dd-link">Read more <span aria-hidden="true">→</span></span>
            </Link>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="R1.7" title="Content templates" intro="Each template rendered from its fixture in content/_fixtures." />
        <ul className="dd-grid is-4">
          {['problem', 'brand', 'guide', 'state'].map((t) => (
            <li key={t} className="dd-cell">
              <ArrowLink href={`/dev/ui/${t}`}>{t}</ArrowLink>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand title="Get a free quote" text={columbia.directAnswer} />
      <Container>
        <p className="dd-small dd-muted py-8">Dev only. 404 in production.</p>
      </Container>
    </SiteRoot>
  );
}
