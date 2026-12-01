import '@/components/home/home.css';
import PageShell from '@/components/ui/PageShell';
import Section from '@/components/ui/Section';
import { SectionHead } from '@/components/ui/Heading';
import Faq from '@/components/ui/Faq';
import { ArrowLink } from '@/components/ui/Button';
import Hero from '@/components/home/Hero';
import ServicesSection from '@/components/home/ServicesSection';
import RecoveryProcess from '@/components/home/RecoveryProcess';
import HomeLocations from '@/components/home/HomeLocations';
import HomeRecoveries from '@/components/home/HomeRecoveries';
import HomeTeam from '@/components/home/HomeTeam';
import TestimonialsSection from '@/components/home/TestimonialsSection';
import EmergencyContact from '@/components/home/EmergencyContact';
import SiteLeadForm from '@/components/forms/SiteLeadForm';
import { homeFaqs } from '@/data/homeFaqs';

// Server component (R1.10). Sections alternate white and grey; the only client code is the quote form
// (SiteLeadForm → HubSpot contact form, R1.12).
export default function HomePage() {
  return (
    <PageShell>
      <Hero />
      <ServicesSection />
      <RecoveryProcess />
      <HomeLocations />
      <HomeTeam />
      <HomeRecoveries />

      <Section id="faq">
        <SectionHead title="Data recovery FAQs" />
        {/* Answers are in the server HTML: they must match the FAQPage JSON-LD that page.tsx builds from homeFaqs,
            so `schema` stays off here. */}
        <Faq
          items={homeFaqs.map((faq) => ({
            question: faq.question,
            answerText: faq.answer,
            answer: (
              <>
                <p>{faq.answer}</p>
                {faq.link ? <ArrowLink href={faq.link.href}>{faq.link.label}</ArrowLink> : null}
              </>
            ),
          }))}
        />
      </Section>

      <TestimonialsSection />

      <Section id="evaluation" trackPosition="form_intro">
        <div className="dd-split is-wide-right">
          <div className="home-form-copy">
            <h2 className="dd-h2">Free data recovery evaluation</h2>
            <p className="dd-lead">Tell us what failed. A specialist replies within one business day. No data, no charge.</p>
          </div>
          <SiteLeadForm />
        </div>
      </Section>

      <EmergencyContact />
    </PageShell>
  );
}
