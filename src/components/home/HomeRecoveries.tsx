import { reviewCases, type ReviewCaseId } from '@/data/reviewCases';
import Section from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import { ReviewGrid, fromReviewCase } from '@/components/ui/Review';

// Real recoveries from Google reviews (spec v4 W4). These replace the example scenarios on the homepage.
const homeReviewIds: ReviewCaseId[] = ['R1', 'R3', 'R4'];

export default function HomeRecoveries() {
  return (
    <Section id="recent-recoveries" grey>
      <SectionHead title="Recent recoveries, in our clients' words" />
      <ReviewGrid reviews={homeReviewIds.map((id) => fromReviewCase(reviewCases[id]))} />
    </Section>
  );
}
