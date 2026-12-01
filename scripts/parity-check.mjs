#!/usr/bin/env node
// R1.11 parity check: compares every URL in scripts/url-inventory.txt (committed; docs/ is gitignored) between the live site and a local
// build, and exits non-zero on any SEO regression.
//
//   npm run build && npm start                      # local build on :3000
//   node scripts/parity-check.mjs                   # live www vs localhost:3000
//   node scripts/parity-check.mjs --live http://localhost:3100   # a local build of main instead of www
//   node scripts/parity-check.mjs --only /blog      # only paths containing "/blog"
//   node scripts/parity-check.mjs --verbose         # print what differs for every URL
//
// Compared: status code, redirect target, <title>, meta description, canonical, robots meta, H1, H2 list,
// visible word count (whole page and inside <main>), internal link count, JSON-LD @types.
// Regressions: a different status, redirect target, title, description, canonical, robots or H1; a live H2
// missing locally; visible words (page or <main>) down more than 10%; fewer internal links; a live JSON-LD @type missing.
// Extra H2s, extra links, extra words and extra JSON-LD types are reported as notes, not regressions.
//
// Live requests are sequential with a pause between them (Vercel's Security Checkpoint blocks bursts).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const LIVE = (opt('--live', 'https://www.diskdoctorsamerica.com')).replace(/\/$/, '');
const LOCAL = (opt('--local', 'http://localhost:3000')).replace(/\/$/, '');
const ONLY = opt('--only', '');
const VERBOSE = args.includes('--verbose');
const PAUSE_MS = Number(opt('--pause', LIVE.includes('localhost') ? '0' : '700'));
const SITE = 'https://www.diskdoctorsamerica.com';

const here = path.dirname(fileURLToPath(import.meta.url));
const paths = fs
  .readFileSync(path.join(here, 'url-inventory.txt'), 'utf8')
  .split('\n')
  .map((l) => l.replace(/#.*/, '').trim())
  .filter(Boolean)
  .filter((p) => !ONLY || p.includes(ONLY));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const decode = (s) =>
  s
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)));
const clean = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)')`, 'i'));
  return m ? decode(m[1] ?? m[2]) : null;
};
const findTag = (html, re) => (html.match(re) || [])[0] || '';
/** Site-relative path of a URL on this site (absolute or relative), or null for other sites. */
const sitePath = (href, base) => {
  try {
    const u = new URL(href, base + '/');
    if (u.origin !== new URL(base).origin && u.origin !== SITE) return null;
    return u.pathname.replace(/\/$/, '') || '/';
  } catch {
    return null;
  }
};

function extract(html, base) {
  const head = html.slice(0, html.indexOf('</head>') + 1 || undefined);
  const body = html.slice(html.indexOf('<body'));
  const metaByName = (name) => attr(findTag(head, new RegExp(`<meta[^>]+name="${name}"[^>]*>`, 'i')), 'content');
  const visible = body
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<template\b[\s\S]*?<\/template>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ');
  const countWords = (html) => clean(html).split(' ').filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const words = countWords(visible);
  // Words inside <main> only: header and footer changes can't hide a loss of page content.
  const mainMatch = visible.match(/<main\b[\s\S]*<\/main>/i);
  const mainWords = mainMatch ? countWords(mainMatch[0]) : null;
  const links = [...body.matchAll(/<a\b[^>]*>/gi)]
    .map((m) => attr(m[0], 'href'))
    .filter((h) => h && !h.startsWith('#') && !/^(tel|mailto|javascript):/i.test(h))
    .map((h) => sitePath(h, base))
    .filter(Boolean);
  const types = new Set();
  const collect = (node) => {
    if (Array.isArray(node)) return node.forEach(collect);
    if (!node || typeof node !== 'object') return;
    if (node['@type']) [].concat(node['@type']).forEach((t) => types.add(t));
    if (node['@graph']) collect(node['@graph']);
  };
  for (const m of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      collect(JSON.parse(m[1]));
    } catch {
      types.add('(invalid JSON-LD)');
    }
  }
  const canonicalTag = findTag(head, /<link[^>]+rel="canonical"[^>]*>/i);
  return {
    title: clean(findTag(head, /<title[^>]*>[\s\S]*?<\/title>/i)),
    description: metaByName('description'),
    canonical: canonicalTag ? attr(canonicalTag, 'href') : null,
    robots: metaByName('robots'),
    h1: [...body.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => clean(m[1])).join(' | '),
    h2: [...body.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => clean(m[1])),
    words,
    mainWords,
    links: links.length,
    types: [...types].sort(),
  };
}

async function get(base, p) {
  const res = await fetch(base + p, { redirect: 'manual', headers: { 'User-Agent': 'DiskDoctor-parity-check' } });
  const location = res.headers.get('location');
  const out = { status: res.status, location: location ? sitePath(location, base) ?? location : null };
  if (res.status === 200 && (res.headers.get('content-type') || '').includes('text/html')) {
    Object.assign(out, extract(await res.text(), base));
  } else {
    await res.arrayBuffer();
  }
  return out;
}

const fmt = (v) => (Array.isArray(v) ? `[${v.join(', ')}]` : JSON.stringify(v));
let regressions = 0;
let notes = 0;
const rows = [];
for (const p of paths) {
  let live, local;
  try {
    live = await get(LIVE, p);
    if (PAUSE_MS) await sleep(PAUSE_MS);
    local = await get(LOCAL, p);
  } catch (e) {
    rows.push({ p, bad: [`fetch failed: ${e.message}`], info: [] });
    regressions++;
    continue;
  }
  const bad = [];
  const info = [];
  if (live.status !== local.status) bad.push(`status ${live.status} → ${local.status}`);
  if (live.location !== local.location) bad.push(`redirect ${live.location} → ${local.location}`);
  if (live.status === 200 && local.status === 200 && 'title' in live) {
    for (const k of ['title', 'description', 'canonical', 'robots', 'h1']) {
      if (live[k] !== local[k]) bad.push(`${k} ${fmt(live[k])} → ${fmt(local[k])}`);
    }
    const missing = live.h2.filter((h) => !local.h2.includes(h));
    const extra = local.h2.filter((h) => !live.h2.includes(h));
    if (missing.length) bad.push(`H2 missing: ${fmt(missing)}`);
    if (extra.length) info.push(`H2 added: ${fmt(extra)}`);
    const change = live.words ? (local.words - live.words) / live.words : 0;
    if (change < -0.1) bad.push(`words ${live.words} → ${local.words} (${Math.round(change * 100)}%)`);
    else if (local.words !== live.words) info.push(`words ${live.words} → ${local.words} (${change >= 0 ? '+' : ''}${Math.round(change * 100)}%)`);
    if (live.mainWords && local.mainWords !== null) {
      const mainChange = (local.mainWords - live.mainWords) / live.mainWords;
      if (mainChange < -0.1) bad.push(`words in <main> ${live.mainWords} → ${local.mainWords} (${Math.round(mainChange * 100)}%)`);
      else if (local.mainWords !== live.mainWords) info.push(`words in <main> ${live.mainWords} → ${local.mainWords} (${mainChange >= 0 ? '+' : ''}${Math.round(mainChange * 100)}%)`);
    }
    if (local.links < live.links) bad.push(`internal links ${live.links} → ${local.links}`);
    else if (local.links !== live.links) info.push(`internal links ${live.links} → ${local.links}`);
    const lostTypes = live.types.filter((t) => !local.types.includes(t));
    const newTypes = local.types.filter((t) => !live.types.includes(t));
    if (lostTypes.length) bad.push(`JSON-LD missing: ${fmt(lostTypes)}`);
    if (newTypes.length) info.push(`JSON-LD added: ${fmt(newTypes)}`);
  }
  if (bad.length) regressions++;
  if (info.length) notes++;
  rows.push({ p, live, local, bad, info });
}

for (const { p, live, local, bad, info } of rows) {
  const tag = bad.length ? 'FAIL' : 'ok  ';
  const summary = live
    ? `${live.status}${live.location ? ` → ${live.location}` : ''}${'words' in (live || {}) ? `  words ${live.words}→${local.words}  links ${live.links}→${local.links}` : ''}`
    : '';
  console.log(`${tag} ${p}  ${summary}`);
  for (const b of bad) console.log(`       ✗ ${b}`);
  if (VERBOSE || bad.length) for (const i of info) console.log(`       · ${i}`);
}
console.log(
  `\nParity: ${rows.length} URLs, ${rows.length - regressions} ok, ${regressions} with regressions, ${notes} with notes` +
    `\nLive: ${LIVE}  Local: ${LOCAL}`,
);
process.exit(regressions ? 1 : 0);
