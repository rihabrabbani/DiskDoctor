import Section from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import Faq from '@/components/ui/Faq';
import { ArrowLink } from '@/components/ui/Button';

// Answers are always in the server HTML (native <details>): the page's FAQPage JSON-LD is built from the
// same list by the page itself, and Google only accepts FAQ markup whose answers are on the page.
export default function ServiceFAQ({
  faqs,
  grey = true,
}: {
  faqs: { question: string; answer: string; link?: { href: string; label: string } }[];
  grey?: boolean;
}) {
  if (!faqs?.length) return null;

  return (
    <Section grey={grey}>
      <SectionHead title="Frequently asked questions" />
      <Faq
        items={faqs.map((faq) => ({
          question: faq.question,
          answer: faq.link ? (
            <>
              <p>{faq.answer}</p>
              <p>
                <ArrowLink href={faq.link.href}>{faq.link.label}</ArrowLink>
              </p>
            </>
          ) : (
            faq.answer
          ),
        }))}
      />
    </Section>
  );
}
