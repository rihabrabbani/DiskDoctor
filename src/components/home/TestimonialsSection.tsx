import './home.css';
import { testimonials } from '@/data/testimonials';
import { COLUMBIA_MAPS_URL } from '@/lib/site';
import Section from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import { ReviewGrid, RatingLine, fromTestimonial } from '@/components/ui/Review';

// Every testimonial, server-rendered (no carousel, no client JS). Each keeps its five stars and the
// reviewer's position ("Customer") in the source line.
const reviews = testimonials.map((t) => ({
  ...fromTestimonial(t),
  stars: 5,
  source: [t.position, t.source].filter(Boolean).join(' · '),
}));

export default function TestimonialsSection() {
  return (
    <Section grey>
      <SectionHead
        title="What our clients say"
        intro="Real stories from clients who trusted DiskDoctor with their most critical data recovery needs."
      />
      <ReviewGrid reviews={reviews} columns={2} />
      <div className="dd-actions home-reviews-more">
        <a href={COLUMBIA_MAPS_URL} data-map-link="reviews" target="_blank" rel="noopener noreferrer" className="dd-link">
          Read our Google reviews <span aria-hidden="true">→</span>
        </a>
        <RatingLine />
      </div>
    </Section>
  );
}
