import './home.css';
import { getImageProps } from 'next/image';
import Link from 'next/link';
import { PHONE_TEL } from '@/lib/site';
import { LAB_PHOTOS } from '@/data/labPhotos';
import { Container } from '@/components/ui/Section';
import Button from '@/components/ui/Button';
import Icon from '@/components/ui/Icon';
import { RatingLine } from '@/components/ui/Review';

// Hero photo, art-directed: P1 (landscape) from 640 px up, P14 (vertical) on phones. One <picture> with two
// sources, so each device downloads only its own photo. Eager with fetchpriority=high; the box has a fixed
// aspect ratio at every width (home.css), so nothing shifts while it loads.
const HERO_DESKTOP = LAB_PHOTOS.P1;
const HERO_MOBILE = LAB_PHOTOS.P14;
// One <img> serves both photos, so its alt text fits both (each shows a technician at a clean hood).
const HERO_ALT = 'Technician working on an open hard drive at the clean-air hood in the Disk Doctors lab, Columbia, MD';
const heroImg = getImageProps({
  src: HERO_DESKTOP.src,
  alt: HERO_ALT,
  fill: true,
  sizes: '(min-width: 960px) 45vw, 100vw',
  loading: 'eager',
  fetchPriority: 'high',
}).props;
const heroMobile = getImageProps({
  src: HERO_MOBILE.src,
  alt: HERO_ALT,
  fill: true,
  sizes: '100vw',
  loading: 'eager',
  fetchPriority: 'high',
}).props;

const trustItems: { label: string; href?: string }[] = [
  { label: 'Free shipping to our lab and back', href: '/mail-in-data-recovery' },
  { label: 'Pickup and on-site diagnostics available' },
  { label: '35+ years · 15,000+ cases recovered · 95% success rate' },
  { label: 'ISO 9001 certified lab · certified clean room' },
];

export default function Hero() {
  return (
    <section className="dd-hero home-hero" data-track-position="hero">
      <Container>
        <div className="dd-hero-grid has-aside">
          <div>
            <h1 className="dd-h1">Data recovery services for hard drives, SSDs and RAID servers</h1>
            <p className="dd-lead">
              Recovering data since 1991 at our ISO 9001 certified lab in Columbia, Maryland, which has a certified clean room.
              Our Virginia office is in Tysons. Free evaluation. No data, no charge.
            </p>
            <div className="dd-actions">
              <Button href="/contact" size="lg">
                Book a free evaluation
              </Button>
              <Button href={PHONE_TEL} variant="outline" size="lg" icon="phone">
                24/7: (410) 937-7332
              </Button>
            </div>
            <div className="dd-hero-note">
              <RatingLine />
            </div>
            <ul className="dd-ticks home-hero-trust">
              {trustItems.map((item) => (
                <li key={item.label}>
                  <Icon name="check" size={18} />
                  {item.href ? <Link href={item.href}>{item.label}</Link> : <span>{item.label}</span>}
                </li>
              ))}
            </ul>
          </div>
          <div className="home-hero-media">
            <picture>
              <source media="(max-width: 639px)" srcSet={heroMobile.srcSet} sizes={heroMobile.sizes} />
              <img {...heroImg} alt={HERO_ALT} />
            </picture>
          </div>
        </div>
      </Container>
    </section>
  );
}
