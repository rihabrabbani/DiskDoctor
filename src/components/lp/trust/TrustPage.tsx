import Image from 'next/image';
import Link from 'next/link';
import logo from '@/../public/images/light_mode.png';
import LabFigure from '@/components/lab/LabFigure';
import { lpTeam } from '@/lp/config/team';
import {
  CHIPS,
  OFFERS,
  PICKUP_NOTE,
  PRICING_STEPS,
  PROFILES,
  REGION,
  labPhotos,
  presetDevice,
  trustFaq,
  trustReview,
  trustVariant,
  type Region,
  type TrustPageData,
  type TrustReview,
} from '@/lp/trust';
import LpForm from '../LpForm';
import LpStickyBar from '../LpStickyBar';
import { LP_FORM_ONE_STEP } from '@/lp/config/form';
import LpIcon, { type IconName } from '../LpIcon';
import { Initials, ReviewStars } from '../ReviewBits';
import './trust.css';

// Ads brief 29 Nov 2026, section 2: the "trust" template, top to bottom. Server-rendered; the only
// client code is the existing 2-step form (LpForm: events, hidden fields, dd_lead handoff unchanged).
// Links that open the form reuse the old data-cta values (hero, card, sticky, footer), since dd_cta
// goes to HubSpot. Virginia pages never say where the recovery is done: no "lab", Columbia or Maryland.

function Header({ region }: { region: Region }) {
  const r = REGION[region];
  return (
    <header className="lpt-header" data-track-position="header">
      <div className="lp-wrap">
        {/* No link here: the only homepage link is the small one in the footer (brief 2.1). */}
        <Image src={logo} alt="Disk Doctors" height={40} className="lpt-logo" priority />
        <div className="lpt-header-actions">
          <a href={r.tel} className="lp-btn lp-btn-ink lpt-header-call">
            <LpIcon name="phone" size={17} />
            {r.phone}
          </a>
          <a href="#start" data-cta="sticky" className="lp-btn lp-btn-red lpt-header-start">
            Book a free evaluation
          </a>
        </div>
      </div>
    </header>
  );
}

// One inline script, first thing in the page:
// 1. Reviewer photos are hotlinked from Google (dev note 29 Nov). The initials circle sits underneath, and this
//    listens (before any photo loads) for a photo that fails and hides it, so a dead Google URL shows the
//    initials, never a broken image. Same 40px box either way: nothing shifts.
// 2. Clarity tags (Ads v6, 30 Nov): lp_template and lp_campaign. Clarity itself loads later through GTM, so the
//    calls go into Clarity's standard queue (window.clarity.q), which clarity.js reads when it starts.
const PAGE_SCRIPT = [
  `document.addEventListener('error',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('lpt-avatar-img'))t.style.display='none'},true);`,
  `try{var w=window;w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments)};`,
  `var c=new URLSearchParams(location.search).get('utm_campaign');`,
  `w.clarity('set','lp_template','v2');w.clarity('set','lp_campaign',c?c.slice(0,100):'none')}catch(e){}`,
].join('');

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

function ReviewCard({ review, hero = false }: { review: TrustReview; hero?: boolean }) {
  return (
    <figure className={hero ? 'lpt-review is-hero' : 'lpt-review'}>
      <ReviewStars stars={review.stars} />
      <blockquote>{review.text}</blockquote>
      <figcaption>
        <span className="lpt-avatar">
          <Initials name={review.name} size={40} />
          {/* eslint-disable-next-line @next/next/no-img-element -- hotlinked on purpose, not via next/image */}
          <img
            className="lpt-avatar-img"
            src={review.photo_url}
            width={40}
            height={40}
            alt={review.google_name}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        </span>
        <span>
          <strong>{review.name}</strong>
          <span>Google review · {review.year}</span>
        </span>
      </figcaption>
      <a className="lpt-verify" href={review.review_url} target="_blank" rel="noopener nofollow">
        <GoogleG />
        Verify on Google <span aria-hidden="true">↗</span>
      </a>
    </figure>
  );
}

function Hero({ page, form }: { page: TrustPageData; form: React.ReactNode }) {
  const r = REGION[page.region];
  const profile = PROFILES[r.profile];
  return (
    <section className="lpt-hero">
      <div className="lp-wrap lpt-hero-grid">
        <div className="lpt-hero-copy" data-track-position="hero">
          <h1 className="lpt-h1">{page.h1}</h1>
          <p className="lpt-sub">{page.subline}</p>
          <ul className="lpt-chips">
            {CHIPS[page.region].map((c) => (
              <li key={c}>
                <a href="#start" data-cta="hero">
                  <LpIcon name="check" size={14} strokeWidth={3} />
                  {c}
                </a>
              </li>
            ))}
          </ul>
          <p className="lpt-chips-note">*{PICKUP_NOTE[page.region]}</p>
          {/* Phones only (Ads v6): the trust bar's rating is below the first screen there. */}
          <p className="lpt-hero-rating">
            <span className="lpt-hero-rating-star" aria-hidden="true">
              ★
            </span>
            {profile.rating} on Google · {profile.count} reviews ·{' '}
            <a href={profile.mapsUrl} target="_blank" rel="noopener noreferrer" data-map-link="reviews">
              Verify <span aria-hidden="true">↗</span>
            </a>
          </p>
        </div>
        <div className="lpt-hero-form">
          {form}
          <a href={r.tel} className="lpt-hero-call" data-track-position="hero_call">
            <LpIcon name="phone" size={20} />
            <span>
              Or call <strong>{r.phone}</strong>
            </span>
          </a>
        </div>
        <div className="lpt-hero-review" data-track-position="hero_review">
          <ReviewCard review={trustReview(page.hero_review, page.region)} hero />
        </div>
      </div>
    </section>
  );
}

function TrustBar({ region }: { region: Region }) {
  const p = PROFILES[REGION[region].profile];
  const items: { icon?: IconName; star?: true; title: string; sub?: string }[] = [
    { star: true, title: `${p.rating} ★ on Google`, sub: `(${p.count} reviews)` },
    { icon: 'done', title: '95% recovery rate' },
    { icon: 'lock', title: 'Fixed quote, no hidden fees' },
    { icon: 'pin', title: REGION[region].walkIn },
  ];
  return (
    <section className="lpt-trustbar" aria-label="Why customers trust us" data-track-position="trust_bar">
      <ul className="lp-wrap">
        {items.map((it) => (
          <li key={it.title}>
            <span className="lpt-trust-icon" aria-hidden="true">
              {it.star ? '★' : <LpIcon name={it.icon!} size={22} />}
            </span>
            <span>
              <strong>{it.title}</strong>
              {it.sub && <span> {it.sub}</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// #pricing and #offers: the ad sitelinks point at these anchors (Ads, task 356).
function Pricing({ page }: { page: TrustPageData }) {
  return (
    <section id="pricing" className="lp-grey" data-track-position="pricing" aria-labelledby="lpt-pricing-h">
      <div className="lp-wrap lp-sec">
        <h2 id="lpt-pricing-h" className="lp-h2">
          How our pricing works
        </h2>
        <ol className="lpt-steps">
          {PRICING_STEPS.map((s, i) => (
            <li key={s.title}>
              <span className="lp-step-num">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="lpt-pricing-line">No hidden fees, no surprises. Read what our customers say below.</p>
        <div className="lpt-pricing-review">
          <ReviewCard review={trustReview(page.pricing_review, page.region)} />
        </div>
      </div>
    </section>
  );
}

function Offers({ region }: { region: Region }) {
  return (
    <section id="offers" data-track-position="offers" aria-label="What you get">
      <div className="lp-wrap lp-sec lpt-offers">
        {OFFERS[region].map((o) => (
          <a key={o.title} href="#start" data-cta="card" className="lpt-offer">
            <span className="lp-card-icon">
              <LpIcon name="check" size={20} strokeWidth={2.6} />
            </span>
            <h3>{o.title}</h3>
            <p>{o.text}</p>
          </a>
        ))}
      </div>
    </section>
  );
}

function Intro({ page }: { page: TrustPageData }) {
  return (
    <section className="lp-grey" data-track-position="intro" aria-labelledby="lpt-intro-h">
      <div className="lp-wrap lp-sec lpt-intro">
        <div>
          <h2 id="lpt-intro-h" className="lp-h2">
            {page.intro_heading}
          </h2>
          <p>{page.intro_body}</p>
        </div>
        <ul className="lpt-bullets">
          {page.bullets.map((b) => (
            <li key={b}>
              <span className="lp-tick">
                <LpIcon name="check" size={15} strokeWidth={3} />
              </span>
              {b}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ReviewWall({ page }: { page: TrustPageData }) {
  const profile = PROFILES[REGION[page.region].profile];
  return (
    <section id="reviews" data-track-position="reviews" aria-labelledby="lpt-reviews-h">
      <div className="lp-wrap lp-sec">
        <h2 id="lpt-reviews-h" className="lp-h2">
          What our customers say
        </h2>
        <p className="lpt-wall-label">
          <GoogleG /> Reviews from Google
        </p>
        <div className="lpt-wall">
          {page.reviews.map((id) => (
            <ReviewCard key={id} review={trustReview(id, page.region)} />
          ))}
        </div>
        <a
          href={profile.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-map-link="reviews"
          className="lp-btn lp-btn-ghost lpt-all-reviews"
        >
          Read all reviews on Google
        </a>
      </div>
    </section>
  );
}

function Team({ region }: { region: Region }) {
  return (
    <section data-track-position="team" aria-labelledby="lp-team-h">
      <div className="lp-wrap lp-team">
        <h2 id="lp-team-h" className="lp-h2">
          Who handles your drive
        </h2>
        <p className="lpt-team-sub">{REGION[region].teamSub}</p>
        <ul className="lp-team-list">
          {lpTeam(region === 'va').map((m) => (
            <li key={m.id}>
              <Image src={m.photo} alt={m.alt} width={96} height={96} loading="lazy" className="lp-team-photo" />
              <div>
                <strong>{m.name}</strong>
                <span className="lp-team-title">{m.title}</span>
                <p>{m.line}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// A drawn map card linking to the Google Maps listing: no map tiles or third-party script (brief 2.9).
function MapCard({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="lpt-map" data-map-link="place" aria-label={`${label} on Google Maps`}>
      <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="240" fill="#eef0f3" />
        <path d="M0 70 H400 M0 170 H400 M90 0 V240 M260 0 V240" stroke="#fff" strokeWidth="14" />
        <path d="M0 230 L400 20" stroke="#fff" strokeWidth="22" />
        <path d="M0 120 C120 100 220 150 400 110" stroke="#d9dde3" strokeWidth="6" fill="none" />
        <circle cx="200" cy="118" r="34" fill="#b92d1a" opacity=".12" />
        <path d="M200 84c-14 0-25 11-25 25 0 19 25 43 25 43s25-24 25-43c0-14-11-25-25-25zm0 34a9 9 0 110-18 9 9 0 010 18z" fill="#b92d1a" />
      </svg>
      <span>Open in Google Maps</span>
    </a>
  );
}

function Place({ page }: { page: TrustPageData }) {
  const r = REGION[page.region];
  const photos = labPhotos(page);
  const mapsUrl = PROFILES[r.profile].mapsUrl;
  return (
    <section className="lp-grey" data-track-position="place" aria-labelledby="lpt-place-h">
      <div className="lp-wrap lp-sec">
        <h2 id="lpt-place-h" className="lp-h2">
          {r.placeH}
        </h2>
        {photos.length > 0 && (
          <div className="lpt-photos">
            {photos.map((code) => (
              <LabFigure key={code} code={code} sizes="(min-width: 1024px) 25vw, 50vw" aspect="4 / 3" />
            ))}
          </div>
        )}
        <div className="lpt-place">
          <div className="lp-addr">
            <strong>{r.placeLine}</strong>
            <span>{r.hours}</span>
            <a href={r.tel}>Call {r.phone}</a>
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" data-office={r.profile}>
              Get directions
            </a>
          </div>
          <MapCard href={mapsUrl} label={r.placeH} />
        </div>
      </div>
    </section>
  );
}

function Faq({ items }: { items: TrustPageData['faq'] }) {
  return (
    <section data-track-position="faq" aria-labelledby="lpt-faq-h">
      <div className="lp-wrap lp-sec lp-faq-wrap">
        <h2 id="lpt-faq-h" className="lp-h2">
          Questions people ask first
        </h2>
        <div className="lp-faq">
          {items.map((item, i) => (
            <details key={item.q} open={i === 0}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta({ region }: { region: Region }) {
  const r = REGION[region];
  return (
    <section className="lp-dark" data-track-position="final_cta">
      <div className="lp-wrap lpt-final">
        <h2>Get your free evaluation</h2>
        <div className="lp-final-actions">
          <a href="#start" data-cta="footer" className="lp-btn lp-btn-red">
            Start free evaluation
          </a>
          <a href={r.tel} className="lp-btn lp-btn-ghost-dark">
            Call {r.phone}
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer({ region }: { region: Region }) {
  return (
    <footer className="lpt-footer" data-track-position="footer">
      <div className="lp-wrap">
        {/* prefetch off: ad visitors rarely leave, so don't load these pages in the background. */}
        <Link href="/" prefetch={false}>
          Disk Doctors America
        </Link>
        {region === 'md' && <span>Lab: 10015 Old Columbia Rd, Suite B-215, Columbia, MD 21046</span>}
        <span>Tysons office: 8300 Boone Blvd, Suite 513, Tysons, VA 22182</span>
        <Link href="/privacy" prefetch={false}>
          Privacy policy
        </Link>
      </div>
    </footer>
  );
}

export default function TrustPage({ page }: { page: TrustPageData }) {
  const r = REGION[page.region];
  return (
    <div className="lpt">
      <script dangerouslySetInnerHTML={{ __html: PAGE_SCRIPT }} />
      <Header region={page.region} />
      <main>
        <Hero
          page={page}
          form={
            <LpForm
              variant={trustVariant(page)}
              phone={r.phone}
              tel={r.tel}
              mainLine={false}
              serviceState={r.serviceState}
              presetDevice={presetDevice(page)}
              heading="Book your free evaluation"
              submitLabel="Book my free evaluation"
              submitNote={r.formNote}
              oneStep={LP_FORM_ONE_STEP}
            />
          }
        />
        <TrustBar region={page.region} />
        <Pricing page={page} />
        <Offers region={page.region} />
        <Intro page={page} />
        <ReviewWall page={page} />
        <Team region={page.region} />
        <Place page={page} />
        <Faq items={trustFaq(page)} />
        <FinalCta region={page.region} />
      </main>
      <Footer region={page.region} />
      {/* Phones: fixed bottom call bar, hidden while the form (#start) is on screen. The desktop top bar looks for
          .lp-header, which trust pages don't have, so it stays hidden here. */}
      <LpStickyBar tel={r.tel} phone={r.phone} callLabel={`Call ${r.phone}`} topNote="" />
    </div>
  );
}
