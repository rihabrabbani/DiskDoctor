import './home.css';
import Image from 'next/image';
import { TEAM } from '@/data/team';
import { Container } from '@/components/ui/Section';
import { ArrowLink } from '@/components/ui/Button';

// SEO change list v6, T3: the team on the homepage, names and titles only (bios and Person schema live
// on /about). Not for location pages.
export default function HomeTeam() {
  return (
    <section id="team" aria-labelledby="home-team-h" className="dd-section">
      <Container>
        <div className="dd-section-head">
          <h2 id="home-team-h" className="dd-h2">
            The people behind your recovery
          </h2>
        </div>
        <ul className="home-team">
          {TEAM.map((member) => (
            <li key={member.id}>
              <Image
                src={member.photo}
                alt={member.alt}
                width={800}
                height={800}
                loading="lazy"
                sizes="(min-width: 1248px) 384px, (min-width: 640px) 31vw, 100vw"
              />
              <p className="home-team-name">{member.name}</p>
              <p className="home-team-title">{member.title}</p>
            </li>
          ))}
        </ul>
        <div className="home-team-link">
          <ArrowLink href="/about">Meet the team</ArrowLink>
        </div>
      </Container>
    </section>
  );
}
