#!/usr/bin/env node
// SEO v7, V3: writes src/data/pageDates.json, the date each sitemap URL's own content last changed
// (sitemap.ts uses it for <lastmod>). Run it from the repo root before committing a content change:
//
//   node scripts/page-dates.mjs
//
// Dates come from git history: the last commit that touched the page's own source (a whole file, or just
// that page's entry in a shared data file such as locationCopy.ts). Shared layout (header, footer, page
// templates) doesn't count. A source with uncommitted edits counts as changed today.
// Blog posts aren't listed: sitemap.ts takes their dates from the posts themselves.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const OUT = 'src/data/pageDates.json';
const today = new Date().toISOString().slice(0, 10);
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const headText = (file) => {
  try {
    return git('show', `HEAD:${file}`);
  } catch {
    return null;
  }
};

/** [startLine, endLine, text] of the object literal that contains `marker` (or starts at it). */
function block(text, marker) {
  const at = text.indexOf(marker);
  if (at < 0) return null;
  // The entry's own opening brace: the marker's, or the nearest one before it ("{ slug: 'x', ... }").
  let open = marker.trimEnd().endsWith('{') ? text.indexOf('{', at) : text.lastIndexOf('{', at);
  let depth = 0;
  let quote = null;
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') quote = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) {
      const line = (pos) => text.slice(0, pos).split('\n').length;
      return [line(open), line(i), text.slice(open, i + 1)];
    }
  }
  throw new Error(`unbalanced braces after ${marker}`);
}

const dirty = (path) => git('status', '--porcelain', '--', path) !== '';

function fileDate(path) {
  if (dirty(path)) return today;
  return git('log', '-1', '--format=%cs', '--', path);
}

function entryDate(file, marker) {
  const now = block(fs.readFileSync(file, 'utf8'), marker);
  if (!now) return null;
  const before = headText(file);
  const old = before && block(before, marker);
  if (!old || old[2] !== now[2]) return today;
  return git('log', '-1', '--format=%cs', '--no-patch', `-L${old[0]},${old[1]}:${file}`).split('\n')[0];
}

const latest = (dates) => dates.filter(Boolean).sort().at(-1);

const STATIC = {
  '/': ['src/app/page.tsx', 'src/app/HomePage.tsx', 'src/components/home', 'src/data/homeFaqs.ts'],
  '/about': ['src/app/about', 'src/data/team.ts'],
  '/privacy': ['src/app/privacy'],
  '/terms': ['src/app/terms'],
  '/locations': ['src/app/locations'],
  '/data-recovery-cost': ['src/app/data-recovery-cost', 'src/data/corePages/dataRecoveryCost.ts'],
  '/mail-in-data-recovery': ['src/app/mail-in-data-recovery', 'src/data/corePages/mailInDataRecovery.ts'],
  '/services': ['src/app/services/page.tsx'],
  '/contact': ['src/app/contact'],
};

const dates = {};
for (const [path, sources] of Object.entries(STATIC)) dates[path] = latest(sources.map(fileDate));

// Service pages: a core page file (src/data/corePages/*.ts), else its allServices.ts entry plus its
// serviceLongform.ts entry.
const coreDir = 'src/data/corePages';
const coreFiles = fs.readdirSync(coreDir).filter((f) => !['index.ts', 'types.ts'].includes(f));
const coreById = {};
for (const f of coreFiles) {
  const id = fs.readFileSync(`${coreDir}/${f}`, 'utf8').match(/\bid:\s*'([^']+)'/)?.[1];
  if (id) coreById[id] = `${coreDir}/${f}`;
}
const serviceIds = [...fs.readFileSync('src/data/allServices.ts', 'utf8').matchAll(/^\s{2,4}id:\s*'([^']+)'/gm)].map((m) => m[1]);
for (const id of new Set([...Object.keys(coreById), ...serviceIds])) {
  dates[`/services/${id}`] = coreById[id]
    ? fileDate(coreById[id])
    : latest([entryDate('src/data/allServices.ts', `id: '${id}'`), entryDate('src/data/serviceLongform.ts', `'${id}': {`)]);
}

// Location pages: the locations.ts entry plus the locationCopy.ts entry.
const slugs = [...fs.readFileSync('src/data/locations.ts', 'utf8').matchAll(/^\s{4}slug:\s*'([^']+)'/gm)].map((m) => m[1]);
for (const slug of slugs) {
  dates[`/${slug}`] = latest([entryDate('src/data/locations.ts', `slug: '${slug}'`), entryDate('src/data/locationCopy.ts', `'${slug}': {`)]);
}

for (const [path, date] of Object.entries(dates)) if (!date) throw new Error(`no date for ${path}`);
fs.writeFileSync(OUT, `${JSON.stringify(dates, null, 1)}\n`);
console.log(`${OUT}: ${Object.keys(dates).length} pages`);
