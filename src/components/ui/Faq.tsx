import type { ReactNode } from 'react';
import { faqSchema } from '@/lib/structuredData';

export type FaqItem = { question: string; answer: ReactNode; /** Plain text for FAQPage JSON-LD when `answer` isn't a string. */ answerText?: string };

/**
 * FAQ as native <details>: every answer is in the server HTML (crawlers and no-JS readers get it), open
 * and close need no JavaScript. Questions are H3s. `schema` adds the FAQPage JSON-LD.
 */
export default function Faq({ items, schema = false, open = false }: { items: FaqItem[]; schema?: boolean; open?: boolean }) {
  const valid = items.filter((f) => f.question?.trim());
  if (!valid.length) return null;
  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              faqSchema(valid.map((f) => ({ question: f.question, answer: f.answerText ?? (typeof f.answer === 'string' ? f.answer : '') }))),
            ),
          }}
        />
      )}
      <div className="dd-faq">
        {valid.map((f, i) => (
          <details key={f.question} open={open && i === 0}>
            <summary>
              <h3>{f.question}</h3>
              <span className="dd-faq-icon" aria-hidden="true" />
            </summary>
            <div className="dd-faq-answer">{typeof f.answer === 'string' ? <p>{f.answer}</p> : f.answer}</div>
          </details>
        ))}
      </div>
    </>
  );
}
