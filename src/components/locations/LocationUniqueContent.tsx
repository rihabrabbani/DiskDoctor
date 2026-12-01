import './locations.css';
import { LocationData, isVirginia } from '@/data/locations';
import { SCENARIO_LABEL } from '@/data/scenarios';
import { LocationCopy } from '@/data/locationCopy';
import type { LabPhotoCode } from '@/data/labPhotos';
import Section from '@/components/ui/Section';
import PhotoFigure from '@/components/ui/PhotoFigure';
import OfficeCard, { office } from '@/components/ui/OfficeCard';

// Splits a paragraph into a bold lead and the rest, without changing the text: a short "Label:" prefix
// ("Address:", "How to reach the suite:") or else the first sentence.
function splitLead(paragraph: string): [string, string] {
  const label = paragraph.match(/^([^.:]{3,60}:)\s/);
  if (label) return [label[1], paragraph.slice(label[1].length)];
  const sentence = paragraph.match(/^(.{20,180}?[.?!])\s/);
  if (sentence) return [sentence[1], paragraph.slice(sentence[1].length)];
  return ['', paragraph];
}

// "[text](https://…)" in location copy becomes an external link (new tab, rel noopener).
function withLinks(text: string) {
  return text.split(/(\[[^\]]+\]\(https:\/\/[^)\s]+\))/).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/);
    if (!link) return part;
    return (
      <a key={i} href={link[2]} target="_blank" rel="noopener">
        {link[1]}
      </a>
    );
  });
}

// Second lab photo, next to the intro (Maryland and DC pages only; never on Virginia pages).
const INTRO_PHOTO: Record<string, LabPhotoCode> = {
  'columbia-md': 'P13',
  'baltimore-md': 'P9',
  'washington-dc': 'P2',
  'rockville-md': 'P15',
  'bethesda-md': 'P10',
  'annapolis-md': 'P12',
  'frederick-md': 'P17',
  'potomac-md': 'P14',
};

export default function LocationUniqueContent({
  location,
  copy,
}: {
  location: LocationData;
  copy: LocationCopy;
}) {
  const mapQuery = encodeURIComponent(location.address);
  const [intro, ...rest] = copy.paragraphs;
  const photo = isVirginia(location) ? undefined : INTRO_PHOTO[location.slug];

  return (
    <>
      <Section>
        {/* The location copy is long: an intro, then one row per paragraph with its bold lead on the left.
            The text itself is unchanged. */}
        <div className={photo ? 'dd-split is-wide-left loc-intro' : 'loc-intro'}>
          <div>
            {copy.introHeading && <h2 className="dd-h2 loc-intro-heading">{copy.introHeading}</h2>}
            <p className="loc-intro-text">{withLinks(intro)}</p>
          </div>
          {photo && <PhotoFigure code={photo} sizes="(min-width: 960px) 38vw, 100vw" aspect="4 / 3" />}
        </div>
        {rest.length > 0 && (
          <div className="loc-rows">
            {rest.map((p) => {
              const [lead, body] = splitLead(p);
              return (
                <p key={p.slice(0, 40)} className={lead ? '' : 'is-plain'}>
                  {lead && <strong>{lead}</strong>}
                  {lead && ' '}
                  <span>{withLinks(body.trim())}</span>
                </p>
              );
            })}
          </div>
        )}

        {copy.kind === 'lab' && (
          <div className={`loc-map ${location.isHeadOffice ? 'has-card' : ''}`.trim()}>
            <div>
              <h2 className="dd-h2">Map</h2>
              <div className="loc-map-frame">
                <iframe
                  title={`Map of ${location.fullName}`}
                  loading="lazy"
                  src={`https://maps.google.com/maps?q=${mapQuery}&output=embed`}
                />
              </div>
            </div>
            {/* The Tysons office card already sits in the hero of /tysons-va. */}
            {location.isHeadOffice && <OfficeCard data={office('columbia-md')} />}
          </div>
        )}
      </Section>

      {copy.scenarios.length > 0 && (
        <Section grey>
          <h2 className="dd-h2 loc-section-title">Failures we often see</h2>
          <div className={`dd-grid ${copy.scenarios.length > 1 ? 'is-2' : ''}`.trim()}>
            {copy.scenarios.map((s) => (
              <div key={s.title} className="dd-cell">
                <p className="dd-small dd-muted loc-scenario-label">{SCENARIO_LABEL}</p>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
