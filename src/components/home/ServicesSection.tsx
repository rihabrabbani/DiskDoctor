import './home.css';
import Link from 'next/link';
import { recoveryServices } from '@/data/services';
import type { LabPhotoCode } from '@/data/labPhotos';
import Section from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import PhotoFigure from '@/components/ui/PhotoFigure';
import { ArrowLink } from '@/components/ui/Button';

// Card photos (manifest "/" what_we_recover). The services without a photo follow as plain cells below.
const CARD_PHOTOS: Record<string, LabPhotoCode> = {
  'hard-drive-recovery': 'P8',
  'ssd-recovery': 'P10',
  'raid-recovery': 'P17',
  'nas-recovery': 'P9',
};

const withPhoto = recoveryServices.filter((s) => CARD_PHOTOS[s.id]);
const withoutPhoto = recoveryServices.filter((s) => !CARD_PHOTOS[s.id]);

function LearnMore({ href, title }: { href: string; title: string }) {
  return (
    <Link href={href} className="dd-link">
      Learn more<span className="dd-sr"> about {title.toLowerCase()}</span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}

// The service titles are links too, so /services/hard-drive-recovery (guardrail 4) is linked from the
// homepage body with its own name as the anchor text, first in the grid.
export default function ServicesSection() {
  return (
    <Section id="services" grey flush>
      <SectionHead
        title="What we recover"
        intro="Hard drives, SSDs, RAID arrays, NAS units and business servers, recovered in our Columbia, MD lab."
      />

      <div className="home-services">
        {withPhoto.map((service) => (
          <article key={service.id} className="home-service">
            <PhotoFigure
              code={CARD_PHOTOS[service.id]}
              sizes="(min-width: 1100px) 22vw, (min-width: 720px) 45vw, 100vw"
              aspect="4 / 3"
              caption={false}
            />
            <h3 className="dd-h3">
              <Link href={service.href}>{service.title}</Link>
            </h3>
            <p>{service.description}</p>
            <LearnMore href={service.href} title={service.title} />
          </article>
        ))}
      </div>

      {withoutPhoto.length > 0 && (
        <div className="dd-grid is-2 home-services-more">
          {withoutPhoto.map((service) => (
            <article key={service.id} className="dd-cell">
              <h3>
                <Link href={service.href}>{service.title}</Link>
              </h3>
              <p>{service.description}</p>
              <LearnMore href={service.href} title={service.title} />
            </article>
          ))}
        </div>
      )}

      <div className="home-all-link">
        <ArrowLink href="/services">All services</ArrowLink>
      </div>
    </Section>
  );
}
