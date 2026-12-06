import type { ReactNode } from 'react';
import { Container } from './Section';
import Button from './Button';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/site';

/**
 * The closing call to action: heading, one line, "Book a free evaluation" and the phone. Copy comes from the
 * page; the default phone is the main line (Virginia pages pass the Tysons office line).
 */
export default function CtaBand({
  title,
  text,
  quoteHref = '/contact',
  quoteLabel = 'Book a free evaluation',
  phone = PHONE_DISPLAY,
  tel = PHONE_TEL,
  headingLevel = 2,
}: {
  title: ReactNode;
  text?: ReactNode;
  quoteHref?: string;
  quoteLabel?: string;
  phone?: string;
  tel?: string;
  headingLevel?: 2 | 3;
}) {
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <section className="dd-cta" data-track-position="cta_band">
      <Container>
        <div className="dd-cta-inner">
          <div>
            <H className="dd-h2">{title}</H>
            {text && <p className="dd-lead">{text}</p>}
          </div>
          <div className="dd-actions">
            <Button href={quoteHref} size="lg">
              {quoteLabel}
            </Button>
            <Button href={tel} variant="outline" size="lg" icon="phone">
              {phone}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
