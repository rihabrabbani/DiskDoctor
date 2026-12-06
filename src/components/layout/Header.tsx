'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import logo from '@/../public/images/light_mode.png';
import { locations as allLocations } from '@/data/locations';
import { headerServiceNav } from '@/data/navigation';
import { EMAIL, isVirginiaPath, sitePhone } from '@/lib/site';
import Icon from '@/components/ui/Icon';
import { siteFont } from '@/components/ui/font';
import '@/components/ui/site.css';

// R1.5. A client component only for the menus (open/close) and the path; every link is in the server HTML.
// Virginia pages (brief 9 Nov, section 6): the top bar names the Tysons office only, and the Locations
// menu leaves out the Columbia head office.
const COMPANY = [
  { label: 'About us', href: '/about' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
];

export default function Header() {
  const pathname = usePathname();
  const virginia = isVirginiaPath(pathname);
  const { display: PHONE_DISPLAY, tel: PHONE_TEL } = sitePhone(virginia);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLUListElement>(null);

  const navLocations = virginia ? allLocations.filter((l) => !l.isHeadOffice) : allLocations;
  const offices = navLocations.filter((l) => l.isHeadOffice || l.isTysonsOffice);
  const areas = navLocations.filter((l) => !l.isHeadOffice && !l.isTysonsOffice);

  // Close menus on navigation, outside clicks and Escape.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileOpen(false);
    navRef.current?.querySelectorAll('details[open]').forEach((d) => d.removeAttribute('open'));
  }, [pathname]);
  useEffect(() => {
    const closeAll = (except?: Element | null) =>
      navRef.current?.querySelectorAll('details[open]').forEach((d) => d !== except && d.removeAttribute('open'));
    const onClick = (e: MouseEvent) => {
      const inside = (e.target as Element | null)?.closest?.('.dd-menu details');
      closeAll(inside);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAll();
        setMobileOpen(false);
      }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const isCurrent = (href: string) => (pathname === href ? 'page' : undefined);

  return (
    <header data-track-position="header" className={`dd dd-header ${siteFont.variable}`}>
      <a href="#main" className="dd-skip">
        Skip to content
      </a>
      <div className="dd-topbar">
        <div className="dd-container">
          <ul>
            <li>
              <a href={PHONE_TEL}>{PHONE_DISPLAY}</a>
            </li>
            <li>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </li>
          </ul>
          <span>{virginia ? 'Tysons, VA office' : 'Columbia, MD · Tysons, VA'}</span>
        </div>
      </div>

      <div className="dd-container">
        <nav className="dd-nav" aria-label="Main">
          <Link href="/" className="dd-logo" aria-label="Disk Doctors home">
            <Image src={logo} alt="Disk Doctors" height={40} priority />
          </Link>

          <ul className="dd-menu" ref={navRef}>
            <li>
              <details>
                <summary>
                  Services <Icon name="chevron" size={16} />
                </summary>
                <div className="dd-dropdown">
                  <ul>
                    {headerServiceNav.map((s) => (
                      <li key={s.href}>
                        <Link href={s.href} aria-current={isCurrent(s.href)}>
                          {s.label}
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link href="/services" className="is-all">
                        All services
                      </Link>
                    </li>
                  </ul>
                </div>
              </details>
            </li>
            <li>
              <details>
                <summary>
                  Locations <Icon name="chevron" size={16} />
                </summary>
                <div className="dd-dropdown is-wide">
                  <ul>
                    <li className="dd-dropdown-label">{offices.length > 1 ? 'Offices' : 'Office'}</li>
                    {offices.map((l) => (
                      <li key={l.slug}>
                        <Link href={`/${l.slug}`}>{l.fullName}</Link>
                      </li>
                    ))}
                    <li>
                      <Link href="/locations" className="is-all">
                        All locations
                      </Link>
                    </li>
                  </ul>
                  <ul>
                    <li className="dd-dropdown-label">Service areas</li>
                    {/* R2.6: the Maryland hub, never on Virginia pages. */}
                    {!virginia && (
                      <li>
                        <Link href="/data-recovery-maryland">Maryland (all areas)</Link>
                      </li>
                    )}
                    {areas.map((l) => (
                      <li key={l.slug}>
                        <Link href={`/${l.slug}`}>{l.fullName}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            </li>
            <li>
              <Link href="/free-pickup-and-return" aria-current={isCurrent('/free-pickup-and-return')}>
                <Icon name="truck" size={18} />
                Free pickup
              </Link>
            </li>
            <li>
              <Link href="/data-recovery-cost" aria-current={isCurrent('/data-recovery-cost')}>
                Cost
              </Link>
            </li>
            {/* Part B: with "Free pickup" and the longer button the row is too wide at 1024–1279px, so there "Ship your
                drive" moves into the Company dropdown (dd-menu-wide / dd-menu-narrow). Mobile menu unchanged. */}
            <li className="dd-menu-wide">
              <Link href="/mail-in-data-recovery" aria-current={isCurrent('/mail-in-data-recovery')}>
                Ship your drive
              </Link>
            </li>
            <li>
              <details>
                <summary>
                  Company <Icon name="chevron" size={16} />
                </summary>
                <div className="dd-dropdown">
                  <ul>
                    <li className="dd-menu-narrow">
                      <Link href="/mail-in-data-recovery">Ship your drive</Link>
                    </li>
                    {COMPANY.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href}>{c.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            </li>
          </ul>

          <div className="dd-nav-actions">
            <a href={PHONE_TEL} className="dd-nav-phone" aria-label={`Call ${PHONE_DISPLAY}`}>
              <Icon name="phone" size={18} />
              <span>{PHONE_DISPLAY.replace('+1 ', '')}</span>
            </a>
            {/* Part B, B3: "Free evaluation" below 640px (short span), the full label above. */}
            <Link href="/contact" className="dd-btn dd-btn-primary is-sm dd-nav-cta" aria-label="Book a free evaluation">
              <span className="dd-nav-cta-long">Book a free evaluation</span>
              <span className="dd-nav-cta-short" aria-hidden="true">
                Free evaluation
              </span>
            </Link>
            <button
              type="button"
              className="dd-burger"
              aria-expanded={mobileOpen}
              aria-controls="dd-mobile-menu"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen((o) => !o)}
            >
              <Icon name={mobileOpen ? 'close' : 'menu'} size={24} />
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile menu: in the HTML (hidden), so its links are crawlable too. */}
      <div id="dd-mobile-menu" className="dd-mobile" hidden={!mobileOpen}>
        <div className="dd-container">
          <details>
            <summary>
              Services <Icon name="chevron" size={18} />
            </summary>
            <ul>
              {headerServiceNav.map((s) => (
                <li key={s.href}>
                  <Link href={s.href}>{s.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/services">All services</Link>
              </li>
            </ul>
          </details>
          <details>
            <summary>
              Locations <Icon name="chevron" size={18} />
            </summary>
            <ul>
              {offices.map((l) => (
                <li key={l.slug}>
                  <Link href={`/${l.slug}`}>{l.fullName}</Link>
                </li>
              ))}
              {!virginia && (
                <li>
                  <Link href="/data-recovery-maryland">Maryland (all areas)</Link>
                </li>
              )}
              {areas.map((l) => (
                <li key={l.slug}>
                  <Link href={`/${l.slug}`}>{l.fullName}</Link>
                </li>
              ))}
              <li>
                <Link href="/locations">All locations</Link>
              </li>
            </ul>
          </details>
          <Link href="/free-pickup-and-return">Free pickup &amp; return</Link>
          <Link href="/data-recovery-cost">Cost</Link>
          <Link href="/mail-in-data-recovery">Ship your drive</Link>
          {COMPANY.map((c) => (
            <Link key={c.href} href={c.href}>
              {c.label}
            </Link>
          ))}
          <div className="dd-actions">
            <Link href="/contact" className="dd-btn dd-btn-primary is-block">
              Book a free evaluation
            </Link>
            <a href={PHONE_TEL} className="dd-btn dd-btn-outline is-block">
              <Icon name="phone" />
              {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
