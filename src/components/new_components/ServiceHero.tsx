import type { StaticImageData } from 'next/image';
import PageHero from '@/components/ui/PageHero';
import PhotoFigure from '@/components/ui/PhotoFigure';
import Button from '@/components/ui/Button';
import Icon from '@/components/ui/Icon';
import type { Crumb } from '@/components/ui/Breadcrumbs';
import type { LabPhotoCode } from '@/data/labPhotos';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/site';
import '@/components/services/services.css';

export type ServiceHeroPhoto = {
  /** A lab photo (alt and caption from labPhotos.ts)… */
  code?: LabPhotoCode;
  /** …or any other local image with its alt text. */
  src?: string | StaticImageData;
  alt?: string;
  position?: string;
};

// The design has no emoji: a leading one on the data's urgency line is not shown (the words are).
const LEADING_EMOJI = new RegExp('^\\p{Extended_Pictographic}\\uFE0F?\\s*', 'u');
export const withoutEmoji = (text: string) => text.replace(LEADING_EMOJI, '');

/**
 * Hero for the service templates: breadcrumbs, H1, the page's subtitle and intro, the trust line, the
 * page's two buttons (quote → /contact, phone) and the photo. Server-rendered, no animation.
 */
export default function ServiceHero({
  crumbs,
  crumbSchema = true,
  title,
  subtitle,
  description,
  photo,
  primaryButton,
  primaryHref = '/contact',
  secondaryButton,
  urgencyText,
  showImageBadges = true,
}: {
  crumbs: Crumb[];
  crumbSchema?: boolean;
  title: string;
  subtitle: string;
  description: string;
  photo?: ServiceHeroPhoto;
  primaryButton: string;
  /** Part B, B1.2: where the primary button goes (default /contact; the pickup page jumps to its own form). */
  primaryHref?: string;
  secondaryButton?: string;
  urgencyText?: string;
  // Off for illustration photos, so the badges don't imply the photo shows the DiskDoctor lab.
  showImageBadges?: boolean;
}) {
  const hasPhoto = Boolean(photo && (photo.code || photo.src));
  return (
    <PageHero
      crumbs={crumbs}
      crumbSchema={crumbSchema}
      eyebrow="Professional data recovery"
      title={title}
      wideTitle={title.length > 32}
      intro={
        <>
          <p className="dd-svc-subtitle">{subtitle}</p>
          <p className="dd-lead">{description}</p>
          <ul className="dd-svc-ticks">
            <li>
              <Icon name="check" size={18} />
              95% Success Rate
            </li>
            <li>
              <Icon name="check" size={18} />
              <a href={PHONE_TEL}>24/7: {PHONE_DISPLAY}</a>
            </li>
            <li>
              <Icon name="check" size={18} />
              No Data, No Charge
            </li>
          </ul>
        </>
      }
      actions={
        <>
          <Button href={primaryHref} size="lg">
            {primaryButton}
          </Button>
          {secondaryButton && (
            <Button href={PHONE_TEL} variant="outline" size="lg" icon="phone">
              {secondaryButton}
            </Button>
          )}
        </>
      }
      note={urgencyText ? withoutEmoji(urgencyText) : undefined}
      aside={
        hasPhoto ? (
          <div>
            <PhotoFigure
              code={photo!.code}
              src={photo!.code ? undefined : photo!.src}
              alt={photo!.code ? undefined : photo!.alt || title}
              caption={photo!.code ? undefined : false}
              position={photo!.position}
              sizes="(min-width: 960px) 45vw, 100vw"
              aspect="4 / 3"
              priority
            />
            {showImageBadges && (
              <ul className="dd-tags dd-svc-badges">
                <li className="dd-tag">ISO 9001 Certified Lab</li>
                <li className="dd-tag">Certified Clean Room</li>
              </ul>
            )}
          </div>
        ) : undefined
      }
    />
  );
}
