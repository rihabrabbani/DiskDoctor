import './locations.css';
import Link from 'next/link';
import { LocationData, isVirginia } from '@/data/locations';
import { testimonials } from '@/data/testimonials';
import { telHref } from '@/lib/site';
import lpReviews from '@/lp/data/lp-reviews.json';
import type { LocationReview } from '@/data/locationCopy';
import Section from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import { ReviewGrid, fromLocationReview, fromTestimonial, type Review } from '@/components/ui/Review';

type StoredReview = { location: string; name: string; date?: string; stars: number; text?: string; featuredText?: string; excerpt?: string };

// Virginia pages show Google reviews of the Tysons office only (brief 9 Nov, section 6), from the
// same stored data as the landing pages: the full Google text where stored, never edited.
const TYSONS_REVIEWS: Review[] = Object.entries(lpReviews.reviews as Record<string, StoredReview>)
  .filter(([id, r]) => r.location === 'tysons' && r.stars >= 4 && id !== 'moeez-ahmed')
  .map(([, r]) => ({ name: r.name, date: r.date || undefined, source: 'Google', stars: r.stars, text: r.text ?? r.featuredText ?? r.excerpt ?? '' }));
const TYSONS_MAPS_URL = lpReviews.locations.tysons.mapsUrl;

const COLUMBIA_MAPS_URL = lpReviews.locations.columbia.mapsUrl;

export default function LocationTestimonials({ location, reviews }: { location: LocationData; reviews?: LocationReview[] }) {
  const phone = location.officePhone ?? location.phone;

  if (isVirginia(location)) {
    return (
      <Section grey className="loc-reviews">
        <SectionHead title="Google reviews of our Tysons office" />
        <ReviewGrid reviews={TYSONS_REVIEWS} columns={3} />
        <p className="loc-after">
          <a href={TYSONS_MAPS_URL} target="_blank" rel="noopener noreferrer" data-map-link="reviews">
            See all reviews on Google Maps
          </a>
          {' · '}
          <a href={telHref(phone)}>Call {phone}</a> or <Link href="/contact">get a free evaluation</Link>.
        </p>
      </Section>
    );
  }

  const shown: Review[] = reviews ? reviews.map(fromLocationReview) : testimonials.map(fromTestimonial);

  return (
    <Section grey className="loc-reviews">
      {location.isTysonsOffice ? (
        <SectionHead title="Reviews from our clients" />
      ) : (
        <SectionHead
          title="Reviews for the Columbia lab"
          intro={`Public reviews naming the Columbia facility. ${location.city} jobs are processed there.`}
        />
      )}
      <ReviewGrid reviews={shown} columns={shown.length % 3 === 0 ? 3 : 2} />
      <p className="loc-after">
        {reviews && (
          <>
            <a href={COLUMBIA_MAPS_URL} target="_blank" rel="noopener noreferrer" data-map-link="reviews">
              Read all reviews of our Columbia lab
            </a>
            {' · '}
          </>
        )}
        <a href={telHref(phone)}>Call {phone}</a> or <Link href="/contact">get a free evaluation</Link>.
      </p>
    </Section>
  );
}
