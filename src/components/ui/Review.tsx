import { Initials, ReviewStars, RatingStars } from '@/components/lp/ReviewBits';
import { PROFILES, type TrustReview } from '@/lp/trust';
import reviewsData from '@/lp/trust/reviews.json';
import type { LocationReview } from '@/data/locationCopy';
import { GOOGLE_REVIEWS_URL, type ReviewCase } from '@/data/reviewCases';
import type { Testimonial } from '@/data/testimonials';

/** One verbatim review, from any of the site's review sources. */
export type Review = {
  name: string;
  text: string;
  stars?: number;
  /** "2026", "March 2025"… */
  date?: string;
  /** "Google review", "Angi"… */
  source?: string;
  /** Reviewer's Google photo (hotlinked, never copied). */
  photo?: string;
  photoAlt?: string;
  /** Opens this exact review on Google ("Verify on Google"). */
  reviewUrl?: string;
  /** Case-study reviews (reviewCases.ts): a title (H3), and our context/outcome around the quote. */
  title?: string;
  context?: string;
  outcome?: string;
  /** Link for the source line when there's no per-review URL (the profile's reviews). */
  sourceUrl?: string;
};

const TRUST_REVIEWS = reviewsData as TrustReview[];

/** Google reviews used on the ad landing pages (src/lp/trust/reviews.json), by id (C1…, T1…). */
export function trustReview(id: string): Review | null {
  const r = TRUST_REVIEWS.find((x) => x.id === id);
  if (!r) return null;
  return {
    name: r.name,
    text: r.text,
    stars: r.stars,
    date: r.year,
    source: 'Google review',
    photo: r.photo_url || undefined,
    photoAlt: r.google_name,
    reviewUrl: r.review_url || undefined,
  };
}

/** Which Google profile a landing-page review belongs to ('tysons' for the Virginia office). */
export const trustReviewProfile = (id: string) => TRUST_REVIEWS.find((x) => x.id === id)?.profile;

export const fromLocationReview = (r: LocationReview): Review => ({ name: r.author, text: r.quote, date: r.date, source: 'Google review', stars: 5 });

export const fromReviewCase = (r: ReviewCase): Review => ({
  name: r.reviewer,
  title: r.title,
  context: r.context,
  text: r.quote ? `“${r.quote}”` : '',
  outcome: r.outcome,
  date: r.date,
  source: 'From a Google review',
  sourceUrl: GOOGLE_REVIEWS_URL,
});

export const fromTestimonial = (t: Testimonial): Review => ({ name: t.author, text: t.quote, date: t.date, source: t.source });

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" width="14" height="14" aria-hidden="true" focusable="false">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z" />
    </svg>
  );
}

/**
 * A verbatim review: stars, the reviewer's words, name and date, and "Verify on Google" when the review
 * has its own link. The text is never edited. `feature` = one large review as a section's main visual.
 */
export function ReviewCard({ review, feature = false }: { review: Review; feature?: boolean }) {
  return (
    <figure className={`dd-review ${feature ? 'is-feature' : ''}`.trim()}>
      {review.title && <h3 className="dd-h4">{review.title}</h3>}
      {review.stars !== undefined && <ReviewStars stars={review.stars} />}
      {review.context && <p className="dd-muted">{review.context}</p>}
      {review.text && <blockquote>{review.text}</blockquote>}
      {review.outcome && <p className="dd-muted">{review.outcome}</p>}
      <figcaption>
        <span className="dd-avatar">
          <Initials name={review.name} size={40} />
          {review.photo && (
            // The reviewer's Google photo over the initials, as a background image: if it fails to load the
            // initials simply stay visible (no script needed). Hotlinked, never copied (as on the LPs).
            <span
              className="dd-avatar-img"
              role="img"
              aria-label={review.photoAlt || review.name}
              style={{ backgroundImage: `url("${review.photo}")` }}
            />
          )}
        </span>
        <span>
          <strong>{review.name}</strong>
          {(review.source || review.date) &&
            (review.sourceUrl ? (
              <small>
                <a href={review.sourceUrl} target="_blank" rel="noopener noreferrer" data-map-link="reviews">
                  {[review.source, review.date].filter(Boolean).join(', ')}
                </a>
              </small>
            ) : (
              <small>{[review.source, review.date].filter(Boolean).join(' · ')}</small>
            ))}
        </span>
      </figcaption>
      {review.reviewUrl && (
        <a className="dd-verify" href={review.reviewUrl} target="_blank" rel="noopener nofollow">
          <GoogleG />
          Verify on Google <span aria-hidden="true">↗</span>
        </a>
      )}
    </figure>
  );
}

export function ReviewGrid({ reviews, columns = 3 }: { reviews: Review[]; columns?: 2 | 3 }) {
  return (
    <div className={`dd-reviews is-${columns}`}>
      {reviews.map((r) => (
        <ReviewCard key={`${r.name}-${r.text.slice(0, 24)}`} review={r} />
      ))}
    </div>
  );
}

/**
 * "★★★★★ 4.9 on Google · 58 reviews" for one office's Google profile (the numbers the ad landing pages
 * show; Ads updates them weekly in src/lp/trust). Virginia pages pass profile="tysons".
 */
export function RatingLine({ profile = 'columbia', className = '' }: { profile?: 'columbia' | 'tysons'; className?: string }) {
  const p = PROFILES[profile];
  return (
    <div className={`dd-rating ${className}`.trim()}>
      <RatingStars rating={p.rating} />
      <span>
        <strong>{p.rating}</strong> on Google ·{' '}
        <a href={p.mapsUrl} target="_blank" rel="noopener" data-map-link="reviews">
          {p.count} reviews
        </a>
      </span>
    </div>
  );
}
