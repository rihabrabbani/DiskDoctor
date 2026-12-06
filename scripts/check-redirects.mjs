// R1.9 build guard for src/data/redirects.ts. next.config.ts calls checkRedirects() when it loads, so
// `next build` (and `next dev`) fails with a list of problems if an active redirect:
//   - points to a URL that doesn't exist (no route, or a content page without its content file),
//   - points to a removed page (410, src/lib/gone.ts),
//   - starts or ends a chain (its destination is another active redirect's source), or
//   - repeats a source.
// Also runnable on its own: node scripts/check-redirects.mjs (prints the known URL count).
import fs from 'node:fs';
import path from 'node:path';

const read = (root, f) => fs.readFileSync(path.join(root, f), 'utf8');
const mdx = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.mdx')).map((f) => f.slice(0, -4)) : []);

/** Every URL the site serves (200), from the app routes, data files and content files. */
export function knownPaths(root = process.cwd()) {
  const paths = new Set(['/']);
  // Static app routes (no dynamic segment). The two state hubs need their content file, below.
  const walk = (dir, url) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      if (e.name.startsWith('[') || e.name.startsWith('(') || e.name === 'api' || e.name === 'dev') continue;
      const sub = path.join(dir, e.name);
      if (fs.existsSync(path.join(sub, 'page.tsx')) || fs.existsSync(path.join(sub, 'route.ts'))) paths.add(`${url}/${e.name}`);
      walk(sub, `${url}/${e.name}`);
    }
  };
  walk(path.join(root, 'src/app'), '');
  // The two state hubs exist only with their content file (content/hub/data-recovery-<state>.mdx).
  for (const state of ['maryland', 'virginia']) {
    if (!fs.existsSync(path.join(root, `content/hub/data-recovery-${state}.mdx`))) paths.delete(`/data-recovery-${state}`);
  }
  // Service pages: allServices.ts entries and the core pages (src/data/corePages/*.ts), minus removed ones.
  const gone = read(root, 'src/lib/gone.ts');
  const goneServices = (gone.match(/GONE_SERVICE_IDS = \[([^\]]*)\]/)?.[1] ?? '').match(/'[^']+'/g)?.map((s) => s.slice(1, -1)) ?? [];
  const serviceIds = new Set(
    [...read(root, 'src/data/allServices.ts').matchAll(/^\s{2,4}id:\s*'([^']+)'/gm)].map((m) => m[1]),
  );
  for (const f of fs.readdirSync(path.join(root, 'src/data/corePages'))) {
    const id = read(root, `src/data/corePages/${f}`).match(/\bid:\s*'([^']+)'/)?.[1];
    const p = read(root, `src/data/corePages/${f}`).match(/\bpath:\s*'([^']+)'/)?.[1];
    if (id && p?.startsWith('/services/')) serviceIds.add(id);
  }
  for (const id of serviceIds) if (!goneServices.includes(id)) paths.add(`/services/${id}`);
  // Location pages.
  for (const m of read(root, 'src/data/locations.ts').matchAll(/^\s{4}slug:\s*'([^']+)'/gm)) paths.add(`/${m[1]}`);
  // Blog posts and the R1.7 content pages: only those with a file.
  for (const slug of mdx(path.join(root, 'content/blog'))) paths.add(`/blog/${slug}`);
  // R1.7 content pages (problem, brand, guide, R2.2 service; hubs above): the url in each file's frontmatter.
  for (const type of ['problem', 'brand', 'guide', 'service']) {
    const dir = path.join(root, 'content', type);
    for (const slug of mdx(dir)) {
      const url = fs.readFileSync(path.join(dir, `${slug}.mdx`), 'utf8').match(/^url:\s*["']?([^"'\s]+)/m)?.[1];
      if (url) paths.add(url);
    }
  }
  // Ad landing pages.
  for (const p of JSON.parse(read(root, 'src/lp/trust/pages.json'))) paths.add(`/lp/${p.region}/${p.slug}`);
  return paths;
}

export function checkRedirects(redirects, { gonePaths = new Set(), root = process.cwd() } = {}) {
  const known = knownPaths(root);
  const active = redirects.filter((r) => r.active);
  const sources = new Map();
  const problems = [];
  for (const r of active) {
    if (sources.has(r.source)) problems.push(`${r.source}: listed twice`);
    sources.set(r.source, r.destination);
  }
  for (const r of active) {
    const dest = r.destination.replace(/[?#].*$/, '');
    if (/^https?:/.test(dest)) continue;
    if (gonePaths.has(dest)) problems.push(`${r.source} → ${dest}: the target is a removed (410) page`);
    else if (sources.has(dest)) problems.push(`${r.source} → ${dest} → ${sources.get(dest)}: chain longer than one hop`);
    else if (!known.has(dest)) problems.push(`${r.source} → ${dest}: the target doesn't exist (no route or content file)`);
    if (r.source === dest) problems.push(`${r.source}: redirects to itself`);
  }
  if (problems.length) {
    throw new Error(`Redirect check failed (src/data/redirects.ts):\n  - ${problems.join('\n  - ')}`);
  }
  return { active: active.length, known: known.size };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(`${knownPaths().size} known URLs`);
}
