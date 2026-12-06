import './locations.css';
import { LocationData, isVirginia } from '@/data/locations';
import { LocationCopy } from '@/data/locationCopy';
import type { LabPhotoCode } from '@/data/labPhotos';
import PageHero from '@/components/ui/PageHero';
import Button from '@/components/ui/Button';
import PhotoFigure from '@/components/ui/PhotoFigure';
import OfficeCard, { office } from '@/components/ui/OfficeCard';
import { RatingLine } from '@/components/ui/Review';
import { PHONE_TEL, telHref } from '@/lib/site';

interface LocationHeroProps {
  location: LocationData;
  copy: LocationCopy;
  /** The page has the inline form (SEO v7): "Free evaluation" scrolls to it instead of opening /contact. */
  formHref?: string;
}

// Hero photo for the Maryland and DC pages (real lab photos, manifest wording). Virginia pages never show
// a lab photo: they get the Tysons office card instead.
const HERO_PHOTO: Record<string, LabPhotoCode> = {
  'columbia-md': 'P16',
  'baltimore-md': 'P2',
  'washington-dc': 'P11',
  'rockville-md': 'P1',
  'bethesda-md': 'P4',
  'annapolis-md': 'P8',
  'frederick-md': 'P3',
  'potomac-md': 'P19',
};

export default function LocationHero({ location, copy, formHref = '/contact' }: LocationHeroProps) {
  const va = isVirginia(location);
  const phone = location.officePhone ?? location.phone;
  const eyebrow = location.isHeadOffice
    ? 'Head office laboratory'
    : location.isTysonsOffice
      ? 'Office · walk-ins Mon–Fri 9–5'
      : copy.kind === 'service-area'
        ? va
          ? 'Service area — Tysons office'
          : 'Service area — lab in Columbia, MD'
        : undefined;
  const photo = va ? undefined : HERO_PHOTO[location.slug];

  return (
    <PageHero
      crumbs={[
        { name: 'Locations', href: '/locations' },
        { name: location.fullName, href: `/${location.slug}` },
      ]}
      eyebrow={eyebrow}
      title={`Data recovery in ${location.fullName}`}
      intro={
        <>
          <p className="dd-lead">{copy.directAnswer}</p>
          <p className="loc-hero-sub">{copy.heroDescription}</p>
        </>
      }
      actions={
        <>
          <Button href={formHref} size="lg">
            Book a free evaluation
          </Button>
          <Button href={telHref(phone) || PHONE_TEL} variant="outline" size="lg" icon="phone">
            Call {phone}
          </Button>
        </>
      }
      note={<RatingLine profile={va ? 'tysons' : 'columbia'} />}
      aside={
        va ? (
          location.slug === 'tysons-va' ? (
            // R1.8: the Tysons office interior, the only photo a Virginia page may show.
            <div className="grid gap-5">
              <PhotoFigure code="P24" va sizes="(min-width: 960px) 44vw, 100vw" aspect="16 / 9" priority />
              <OfficeCard data={office('tysons-va')} />
            </div>
          ) : (
            <OfficeCard data={office('tysons-va')} />
          )
        ) : photo ? (
          <PhotoFigure code={photo} sizes="(min-width: 960px) 44vw, 100vw" aspect="4 / 3" priority />
        ) : undefined
      }
    />
  );
}
