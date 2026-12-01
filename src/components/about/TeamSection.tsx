import Image from 'next/image';
import { TEAM } from '@/data/team';
import { Container } from '@/components/ui/Section';
import PhotoFigure from '@/components/ui/PhotoFigure';

// SEO change list v6, T1: "Meet the team" on /about. Named people with their real photos, bios and the quote,
// as an editorial list (photo left, text right) rather than three cards. Every photo is the same square size.
export default function TeamSection() {
  return (
    <section aria-labelledby="team-h" className="dd-section">
      <Container>
        <div className="dd-section-head">
          <span className="dd-eyebrow">Team</span>
          <h2 id="team-h" className="dd-h2">
            Meet the team
          </h2>
          <p className="dd-lead mt-5">The people who answer your call, run the lab and look after your case.</p>
        </div>
        <PhotoFigure code="P21" sizes="(min-width: 1248px) 1200px, 100vw" aspect="16 / 7" className="mb-12" />
        <ul className="dd-list">
          {TEAM.map((member) => (
            <li key={member.id} id={member.id}>
              <article className="dd-split is-wide-right items-start" style={{ paddingBlock: '16px' }}>
                <Image
                  src={member.photo}
                  alt={member.alt}
                  width={800}
                  height={800}
                  loading="lazy"
                  sizes="(min-width: 960px) 34vw, 100vw"
                  className="w-full h-auto aspect-square rounded-2xl"
                  style={{ maxWidth: 380 }}
                />
                <div>
                  <h3 className="dd-h3">{member.name}</h3>
                  <p className="dd-eyebrow is-red" style={{ marginTop: 8 }}>
                    {member.title}
                  </p>
                  <div className="dd-prose mt-5">
                    {member.bio.map((paragraph) => (
                      <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                    ))}
                    {member.quote && (
                      <blockquote>
                        <p>&ldquo;{member.quote}&rdquo;</p>
                      </blockquote>
                    )}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
