import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import type { ReactNode } from 'react';
import Callout from '@/components/ui/Callout';
import ProcessSteps, { type Step } from '@/components/ui/ProcessSteps';
import { SectionHead } from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import PhotoFigure from '@/components/ui/PhotoFigure';
import SiteLeadForm from '@/components/forms/SiteLeadForm';
import { recoverySteps } from '@/data/services';
import { dataRecoveryCost } from '@/data/corePages';
import type { LabPhotoCode } from '@/data/labPhotos';
import type { TopicPage } from '@/lib/content';

// R1-D2: the MDX components content files use (docs/rebuild/content/SCHEMA.md). `topicComponents(page, …)`
// binds them to the page (region, phone, realQuestion), so a file just writes <Process /> or <QuoteCTA />.
// All server-rendered.

const DIAGRAM_DIR = path.join(process.cwd(), 'content', 'diagrams');

/** The standard 3 steps (intake → imaging → return) from src/data/services.ts. Virginia: no lab wording, no photos. */
function processSteps(va: boolean): Step[] {
  const pick = [recoverySteps[0], recoverySteps[1], recoverySteps[3]];
  return pick.map((s) => ({
    // "Lab imaging" is the one step title with lab wording; on Virginia pages it is just "Imaging".
    title: va ? s.title.replace(/^Lab imaging$/, 'Imaging') : s.title,
    text: s.description,
    photo: va ? undefined : (s.photo as LabPhotoCode),
  }));
}

/** The shared "what changes the cost" bullets, from /data-recovery-cost. No prices. */
const COST_SECTION = dataRecoveryCost.sections.find((s) => s.heading === 'What changes the cost of data recovery');

export function topicComponents(page: TopicPage, { phone, tel }: { phone: string; tel: string }) {
  const va = page.region === 'va';

  function StopCallout({ children }: { children?: ReactNode }) {
    return (
      <div className="dd-topic-block">
        <Callout title="Stop using the drive" headingLevel={2}>
          {children}
        </Callout>
      </div>
    );
  }

  function Process({ region }: { region?: string }) {
    const isVa = va || region === 'va';
    return (
      <div className="dd-topic-block dd-topic-wide">
        <ProcessSteps steps={processSteps(isVa)} va={isVa} />
      </div>
    );
  }

  function CostDrivers() {
    if (!COST_SECTION) return null;
    return (
      <div className="dd-topic-block">
        <h2>{COST_SECTION.heading}</h2>
        {COST_SECTION.paragraphs?.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
        <ul>
          {COST_SECTION.bullets?.map((b) => (
            <li key={b.slice(0, 24)}>{b}</li>
          ))}
        </ul>
        <p>
          <Link href="/data-recovery-cost">How data recovery pricing works</Link>
        </p>
      </div>
    );
  }

  /** Inline SVG from content/diagrams/<name>.svg (SEO OPS supplies them in R2). Nothing while it's missing. */
  function Diagram({ name, caption }: { name?: string; caption?: string }) {
    if (!name || !/^[a-z0-9-]+$/.test(name)) return null;
    const file = path.join(DIAGRAM_DIR, `${name}.svg`);
    if (!fs.existsSync(file)) return null;
    const svg = fs.readFileSync(file, 'utf8');
    return (
      <figure className="dd-diagram dd-topic-block">
        <div dangerouslySetInnerHTML={{ __html: svg }} />
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
    );
  }

  /** R2 images brief: an illustrative photo mid-page, from public/images/topics/ (served as the original WebP, no
   *  re-encode). Fixed 16:9 box, lazy. `caption={false}` for none. Never on Virginia pages (rule 5). */
  function Photo({ src, alt, caption }: { src?: string; alt?: string; caption?: string | false }) {
    if (va || !src || !src.startsWith('/images/topics/') || !alt) return null;
    return (
      <PhotoFigure
        src={src}
        alt={alt}
        caption={caption || false}
        aspect="16 / 9"
        sizes="(min-width: 1024px) 720px, 100vw"
        unoptimized
        className="dd-topic-block"
      />
    );
  }

  /** The quote form + phone band: SiteLeadForm (HubSpot contact form, R1.12), never the LP form. */
  function QuoteCTA() {
    return (
      <section id="quote" className="dd-topic-block dd-topic-wide dd-topic-quote" data-track-position="cta_band">
        <div>
          <SectionHead title="Book your free evaluation" intro={page.answer} />
          <div className="dd-actions">
            <Button href={tel} variant="outline" size="lg" icon="phone">
              {phone}
            </Button>
          </div>
        </div>
        <SiteLeadForm phone={phone} tel={tel} va={va} headingLevel={3} />
      </section>
    );
  }

  /** The real question from frontmatter (e.g. a Reddit thread); hidden while its url is null. */
  function RealQuestion() {
    const rq = page.realQuestion;
    if (!rq?.url) return null;
    return (
      <aside className="dd-topic-question dd-topic-block">
        <p className="dd-eyebrow">A real question{rq.subreddit ? ` from ${rq.subreddit}` : ''}</p>
        <p className="dd-h4">
          <a href={rq.url} target="_blank" rel="noopener nofollow">
            {rq.title} <span aria-hidden="true">↗</span>
          </a>
        </p>
      </aside>
    );
  }

  return { StopCallout, Process, CostDrivers, Diagram, Photo, QuoteCTA, RealQuestion };
}
