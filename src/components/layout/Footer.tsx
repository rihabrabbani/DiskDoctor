'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import logo from '@/../public/images/light_mode.png';
import { serviceRoutes } from '@/data/navigation';
import { locations } from '@/data/locations';
import { EMAIL, TYSONS_ADDRESS_LINE, isVirginiaPath, sitePhone, telHref } from '@/lib/site';
import { siteFont } from '@/components/ui/font';
import StickyMobileBar from './StickyMobileBar';
import '@/components/ui/site.css';

// R1.5. A client component only to know the path; it renders on the server. Both offices are head offices.
// Virginia pages show the Tysons office only, with no Columbia address and no "Labs" heading (brief 9 Nov,
// section 6), exactly as before. NAP comes from locations.ts / site.ts.
export default function Footer() {
  const virginia = isVirginiaPath(usePathname());
  const phone = sitePhone(virginia);
  const columbia = locations.find((l) => l.isHeadOffice)!;
  const tysons = locations.find((l) => l.isTysonsOffice)!;
  const offices = virginia ? [tysons] : [columbia, tysons];
  const serviceAreas = locations.filter((l) => !l.isHeadOffice && !l.isTysonsOffice);
  const year = new Date().getFullYear();

  return (
    <>
      <footer data-track-position="footer" className={`dd dd-footer ${siteFont.variable}`}>
        <div className="dd-container">
          <div className="dd-footer-top">
            <div className="dd-footer-brand">
              <Link href="/" aria-label="Disk Doctors home">
                <Image src={logo} alt="Disk Doctors" height={40} />
              </Link>
              <p>
                {`${virginia ? 'Tysons, VA office' : 'Columbia, MD · Tysons, VA office'}. Hard drive, SSD, RAID and server recovery since 1991.`}
              </p>
              <div className={`dd-footer-offices ${offices.length > 1 ? 'is-2' : ''}`}>
                {offices.map((o) => (
                  <div key={o.slug} className="dd-footer-office">
                    <strong>
                      <Link href={`/${o.slug}`}>
                        {o.fullName} {o.isHeadOffice ? '(Head office)' : virginia ? '(office)' : 'office'}
                      </Link>
                    </strong>
                    <address>
                      {o.isTysonsOffice ? (
                        <>
                          Walk-ins Mon–Fri 9–5
                          <br />
                          {TYSONS_ADDRESS_LINE}
                        </>
                      ) : (
                        o.address
                      )}
                    </address>
                    {o.officePhone && (
                      <a href={telHref(o.officePhone)} className="mt-1 inline-block">
                        {o.officePhone}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="dd-footer-cols">
              <div>
                <h2>Contact</h2>
                <ul>
                  <li>
                    <a href={phone.tel}>{phone.display}</a>
                    {/* Part B, B2: the phone line is answered 24/7; the offices keep their walk-in hours. */}
                    <span className="dd-footer-note">Phones answered 24/7</span>
                  </li>
                  <li>
                    <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                  </li>
                  <li>
                    <Link href="/contact">Book a free evaluation</Link>
                  </li>
                  <li>
                    <Link href="/free-pickup-and-return">Free pickup &amp; return</Link>
                  </li>
                  <li>
                    <Link href="/mail-in-data-recovery">Ship your drive</Link>
                  </li>
                  <li>
                    <Link href="/data-recovery-cost">Data recovery cost</Link>
                  </li>
                </ul>
              </div>
              <div>
                <h2>Services</h2>
                <ul>
                  {serviceRoutes.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href}>{link.label}</Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/services">All services</Link>
                  </li>
                </ul>
              </div>
              <div>
                <h2>{virginia ? 'Office' : 'Offices'}</h2>
                <ul>
                  {offices.map((o) => (
                    <li key={o.slug}>
                      <Link href={`/${o.slug}`}>
                        {o.fullName}
                        {o.isHeadOffice ? ' (Head office)' : virginia ? ' (office)' : ''}
                      </Link>
                    </li>
                  ))}
                </ul>
                <h2 className="mt-8">Service areas</h2>
                <ul>
                  {/* R2.6: the Maryland hub, never on Virginia pages. */}
                  {!virginia && (
                    <li>
                      <Link href="/data-recovery-maryland">Maryland (all areas)</Link>
                    </li>
                  )}
                  {serviceAreas.map((l) => (
                    <li key={l.slug}>
                      <Link href={`/${l.slug}`}>{l.fullName}</Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/locations">All locations</Link>
                  </li>
                </ul>
              </div>
              <div>
                <h2>Company</h2>
                <ul>
                  <li>
                    <Link href="/about">About</Link>
                  </li>
                  <li>
                    <Link href="/blog">Blog</Link>
                  </li>
                  <li>
                    <Link href="/contact">Contact</Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="dd-footer-bottom">
            <p>© {year} DiskDoctor Data Recovery. Trusted since 1991.</p>
            <ul>
              <li>
                <Link href="/privacy">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/terms">Terms of Service</Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>
      <div className={`dd ${siteFont.variable}`}>
        <StickyMobileBar virginia={virginia} />
      </div>
    </>
  );
}
