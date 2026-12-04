#!/usr/bin/env node
// Layout sweep (QA mobile brief, SEO OPS seo_tasks 434). Loads every page on many devices and engines, scrolls it
// top to bottom in steps of half a viewport and runs checks A–H:
//   A covered elements · B unexpected sticky/fixed · C horizontal overflow · D text-on-text overlap
//   E cut-off content · F iOS input zoom (<16px) · G tap targets (<44×44) · H images/embeds + CLS
// States per page: as loaded · mobile menu open/closed · quote form step 1 → 2 (local only, NEVER submitted) ·
// FAQ/accordions expanded · scrolled to the bottom.
//
// Needs Playwright, not a project dependency (so package.json stays as it is):
//   npm i --no-save playwright && npx playwright install chromium webkit firefox
// Local (production build):
//   npm run build && npm start            # localhost:3000
//   node scripts/qa/layout-sweep.mjs
// Live, read-only (no form steps, one page at a time, pause between requests, ?dd_internal=1):
//   node scripts/qa/layout-sweep.mjs --live
// Options: --base <url> --out <dir> --engines chromium,webkit,firefox --groups phone,tablet,... --only <substring>
//          --pages /a,/b (exact list) --config 320x568,390x844 (device-name substrings)
//          --concurrency <n> --no-lp --shots <max failure screenshots> --templates (only the template screenshots)
// Output: <out>/results.json, <out>/summary.md, failure screenshots in <out>/fail/, template shots in <out>/templates/.
import fs from 'node:fs';
import path from 'node:path';
import { chromium, webkit, firefox, devices } from 'playwright';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : fallback;
};
const flag = (name) => args.includes(name);
const LIVE = flag('--live');
const BASE = opt('--base', LIVE ? 'https://www.diskdoctorsamerica.com' : 'http://localhost:3000').replace(/\/$/, '');
const OUT = opt('--out', LIVE ? 'docs/rebuild/qa/mobile-sweep/live' : 'docs/rebuild/qa/mobile-sweep');
const ENGINES = opt('--engines', 'chromium,webkit,firefox').split(',');
const GROUPS = opt('--groups', '').split(',').filter(Boolean);
const ONLY = opt('--only', '');
const CONCURRENCY = LIVE ? 1 : Number(opt('--concurrency', '6'));
const LIVE_PAUSE_MS = 1500;
const MAX_SHOTS = Number(opt('--shots', '400'));
const WITH_LP = !flag('--no-lp');
const TEMPLATES_ONLY = flag('--templates');
const DEBUG = flag('--debug');
const CONFIG_FILTER = opt('--config', '').split(',').filter(Boolean);
const PAGES = opt('--pages', '').split(',').filter(Boolean);
const ROOT = process.cwd();

// ---------------------------------------------------------------------------------------------------------------
// Devices. Descriptor names are Playwright's; custom sizes where the brief asks for them.
const d = (name) => {
  const desc = devices[name];
  if (!desc) throw new Error(`Playwright has no device "${name}"`);
  const { defaultBrowserType, ...rest } = desc;
  return rest;
};
const custom = (w, h, mobile = true) => ({
  viewport: { width: w, height: h },
  deviceScaleFactor: mobile ? 3 : 1,
  isMobile: mobile,
  hasTouch: mobile,
  userAgent: mobile ? devices['iPhone 13'].userAgent : undefined,
});
const androidUA = devices['Pixel 7'].userAgent;
const landscape = (w, h) => ({ ...custom(w, h), userAgent: androidUA });

const PHONE_AND_TABLET = [
  { name: '320x568', group: 'small-phone', ctx: custom(320, 568) },
  // Descriptors give the user agent and pixel ratio; their viewports are the visible area under the browser UI
  // (e.g. iPhone 13 is 390×664), so the sizes are set to the brief's screen sizes. "iPhone SE" in Playwright is the
  // 1st gen (320×568), so the 375×667 SE is "iPhone SE (3rd gen)". Galaxy S: Galaxy S24's user agent at 360×800.
  { name: 'iPhone SE 375x667', group: 'small-phone', ctx: { ...d('iPhone SE (3rd gen)'), viewport: { width: 375, height: 667 } } },
  { name: 'iPhone 13 390x844', group: 'phone', ctx: { ...d('iPhone 13'), viewport: { width: 390, height: 844 } } },
  { name: 'Pixel 7 412x915', group: 'phone', ctx: { ...d('Pixel 7'), viewport: { width: 412, height: 915 } } },
  { name: 'Galaxy S 360x800', group: 'phone', ctx: { ...d('Galaxy S24'), viewport: { width: 360, height: 800 } } },
  { name: 'iPhone 15 Pro Max 430x932', group: 'phone', ctx: { ...d('iPhone 15 Pro Max'), viewport: { width: 430, height: 932 } } },
  { name: 'landscape 844x390', group: 'phone-landscape', ctx: landscape(844, 390) },
  { name: 'landscape 915x412', group: 'phone-landscape', ctx: landscape(915, 412) },
  { name: 'iPad Mini 768x1024', group: 'tablet', ctx: d('iPad Mini') },
  { name: 'iPad Air 820x1180', group: 'tablet', ctx: custom(820, 1180) },
  { name: 'iPad landscape 1024x768', group: 'tablet', ctx: d('iPad Mini landscape') },
  { name: 'edge 959x900', group: 'breakpoint', ctx: custom(959, 900, false) },
  { name: 'edge 960x900', group: 'breakpoint', ctx: custom(960, 900, false) },
  { name: 'edge 1023x900', group: 'breakpoint', ctx: custom(1023, 900, false) },
  { name: 'edge 1024x900', group: 'breakpoint', ctx: custom(1024, 900, false) },
];
// The tablet sizes above aren't descriptors with those exact sizes everywhere; fix the viewports to the brief's.
PHONE_AND_TABLET.find((c) => c.name.startsWith('iPad Air')).ctx = { ...d('iPad Mini'), viewport: { width: 820, height: 1180 } };
PHONE_AND_TABLET.find((c) => c.name.startsWith('iPad landscape')).ctx = { ...d('iPad Mini landscape'), viewport: { width: 1024, height: 768 } };
const DESKTOP = [
  { name: 'desktop 1280x720', group: 'desktop', ctx: custom(1280, 720, false) },
  { name: 'desktop 1440x900', group: 'desktop', ctx: custom(1440, 900, false) },
  { name: 'desktop 1920x1080', group: 'desktop', ctx: custom(1920, 1080, false) },
];
const DARK = { name: 'dark 390x844', group: 'dark', ctx: { ...d('iPhone 13'), viewport: { width: 390, height: 844 }, colorScheme: 'dark' } };

function configs() {
  const list = [];
  for (const engine of ENGINES) {
    if (engine !== 'firefox') for (const c of PHONE_AND_TABLET) list.push({ ...c, engine });
    for (const c of DESKTOP) list.push({ ...c, engine, ctx: { ...c.ctx, isMobile: undefined, hasTouch: undefined } });
  }
  if (ENGINES.includes('chromium')) list.push({ ...DARK, engine: 'chromium' });
  // Firefox has no isMobile; desktop contexts drop it everywhere.
  return list
    .map((c) => ({ ...c, ctx: Object.fromEntries(Object.entries(c.ctx).filter(([, v]) => v !== undefined)) }))
    .filter((c) => !GROUPS.length || GROUPS.includes(c.group))
    .filter((c) => !CONFIG_FILTER.length || CONFIG_FILTER.some((f) => c.name.includes(f)));
}
const PHONE_GROUPS = new Set(['small-phone', 'phone', 'phone-landscape', 'dark']);

// ---------------------------------------------------------------------------------------------------------------
// Pages: the sitemap, plus /contact, /thank-you, /blog, a 404, and every /lp page (report-only).
async function pages() {
  const xml = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const extra = ['/contact', '/thank-you', '/blog', '/qa-layout-sweep-404'];
  let lp = [];
  if (WITH_LP) {
    lp = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/lp/trust/pages.json'), 'utf8')).map((p) => `/lp/${p.region}/${p.slug}`);
    lp.push('/lp/raid-nas-server');
  }
  const all = [...new Set([...urls, ...extra, ...lp])];
  if (PAGES.length) return PAGES;
  return all.filter((p) => !ONLY || p.includes(ONLY));
}
const reportOnly = (p) => p === '/' || p.startsWith('/lp/');
function template(p) {
  if (p === '/') return 'home';
  if (p.startsWith('/lp/')) return 'lp';
  if (p === '/blog') return 'blog-index';
  if (p.startsWith('/blog/')) return 'blog-post';
  if (p.startsWith('/services')) return p === '/services' ? 'services-index' : 'service';
  if (p === '/data-recovery-cost' || p === '/mail-in-data-recovery') return 'cost-mail-in';
  if (p === '/contact') return 'contact';
  if (p === '/thank-you') return 'thank-you';
  if (['/about', '/privacy', '/terms'].includes(p)) return 'about-legal';
  if (p === '/locations' || /-(md|va|dc)$/.test(p)) return 'location';
  if (p.includes('qa-layout-sweep-404')) return '404';
  return 'other';
}
const withQuery = (p) => (LIVE ? `${p}${p.includes('?') ? '&' : '?'}dd_internal=1` : p);

// ---------------------------------------------------------------------------------------------------------------
// In-page checks. Runs in the browser; returns issues for the current scroll position.
function inPageChecks(opts) {
  const { phone, atBottom, checks, width } = opts;
  const issues = [];
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cssPath = (el) => {
    const parts = [];
    for (let n = el; n && n.nodeType === 1 && parts.length < 4 && n !== document.body; n = n.parentElement) {
      let s = n.tagName.toLowerCase();
      if (n.id) s += `#${n.id}`;
      const cls = [...n.classList].filter((c) => !c.startsWith('jsx-')).slice(0, 2);
      if (cls.length) s += `.${cls.join('.')}`;
      parts.unshift(s);
    }
    return parts.join(' > ');
  };
  const text = (el) => (el.innerText || el.value || el.getAttribute('aria-label') || el.alt || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const style = (el) => getComputedStyle(el);
  const hiddenByStyle = (el) => {
    // content-visibility: hidden (closed <details> content in Chromium keeps layout boxes), display, opacity.
    if (el.checkVisibility && !el.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true })) return true;
    const closed = el.closest('details:not([open])');
    if (closed && !el.closest('summary')) return true;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const s = style(n);
      if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return true;
      if (n.getAttribute('aria-hidden') === 'true' && n !== document.documentElement) return true;
      if (s.clipPath && s.clipPath !== 'none' && s.position === 'absolute') return true;
      if (s.clip && s.clip !== 'auto' && s.position === 'absolute') return true;
    }
    return false;
  };
  const isHeader = (el) => !!el?.closest?.('header, .dd-header, .lp-topbar, .lpt-header');
  const isBottomBar = (el) => !!el?.closest?.('.dd-sticky-bar, .lp-sticky');
  const main = document.querySelector('main') || document.body;

  // A. Covered elements.
  if (checks.includes('A')) {
    const els = main.querySelectorAll('h1,h2,h3,h4,h5,h6,p,a,button,input,select,textarea,label');
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      // Test the centre of each line box (a link that wraps has a gap at the centre of its bounding box);
      // the element is covered only if every line box that is on screen is covered.
      const parts = [...el.getClientRects()].filter((q) => q.width >= 2 && q.height >= 2);
      const points = (parts.length ? parts : [r])
        .map((q) => [q.left + q.width / 2, q.top + q.height / 2])
        .filter(([x, y]) => x >= 0 && x < vw && y >= 0 && y < vh);
      if (!points.length) continue;
      if (hiddenByStyle(el)) continue;
      if (el.matches('input[type=radio], input[type=checkbox]')) continue; // drawn by their label
      const hits = points.map(([x, y]) => document.elementFromPoint(x, y));
      if (hits.some((h) => h && (h === el || el.contains(h)))) continue;
      const hit = hits.find(Boolean);
      if (!hit) continue;
      // A label's control, or an element inside the same <label>, is the element itself for a tap.
      if (el.tagName === 'LABEL' && (el.control === hit || el.contains(hit))) continue;
      if (hit.closest('label') && hit.closest('label') === el.closest('label')) continue;
      if (isHeader(hit) || isBottomBar(hit)) {
        if (!atBottom || isHeader(hit)) continue; // covered by header/bottom bar while scrolling: ignored
        issues.push({ check: 'A', sel: cssPath(el), text: text(el), detail: `covered by the bottom bar at the bottom of the page (${cssPath(hit)})` });
        continue;
      }
      issues.push({ check: 'A', sel: cssPath(el), text: text(el), detail: `covered by ${cssPath(hit)} "${text(hit)}"` });
    }
  }

  // B. Sticky/fixed elements other than the header and the bottom bar.
  if (checks.includes('B')) {
    for (const el of document.querySelectorAll('body *')) {
      const s = style(el);
      if (s.position !== 'sticky' && s.position !== 'fixed') continue;
      if (s.display === 'none' || isHeader(el) || isBottomBar(el)) continue;
      if (el.matches('header, .dd-header, .lp-topbar, .lpt-header, .dd-sticky-bar, .lp-sticky')) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      issues.push({ check: 'B', sel: cssPath(el), text: text(el).slice(0, 40), detail: `position:${s.position} top:${s.top} (${Math.round(r.width)}×${Math.round(r.height)})` });
    }
  }

  // C. Horizontal overflow.
  if (checks.includes('C')) {
    // The device width, not innerWidth: mobile Chromium widens the layout viewport when a page overflows.
    const cw = width || vw;
    const sw = Math.max(document.documentElement.scrollWidth, vw);
    if (sw > cw) {
      let widest = null;
      let max = cw;
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.right > max + 0.5 && style(el).position !== 'fixed') {
          max = r.right;
          widest = el;
        }
      }
      issues.push({ check: 'C', sel: widest ? cssPath(widest) : '(unknown)', text: widest ? text(widest) : '', detail: `page ${sw}px wide on a ${cw}px screen` });
    }
  }

  // D. Text-on-text overlap (line boxes of text from different blocks), in the viewport.
  if (checks.includes('D')) {
    const blockOf = (n) => {
      for (let e = n.parentElement; e; e = e.parentElement) {
        const dsp = style(e).display;
        if (!dsp.startsWith('inline') || e === main) return e;
      }
      return main;
    };
    const boxes = [];
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    const range = document.createRange();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const parent = n.parentElement;
      if (!parent || hiddenByStyle(parent)) continue;
      range.selectNodeContents(n);
      const block = blockOf(n);
      for (const r of range.getClientRects()) {
        if (r.bottom < 0 || r.top > vh || r.width < 2 || r.height < 2) continue;
        boxes.push({ r, block, node: n });
      }
    }
    const seen = new Set();
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        if (a.block === b.block || a.block.contains(b.block) || b.block.contains(a.block)) continue;
        const ix = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const iy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (ix > 4 && iy > 4) {
          const key = `${cssPath(a.block)}|${cssPath(b.block)}`;
          if (seen.has(key)) continue;
          seen.add(key);
          issues.push({
            check: 'D',
            sel: cssPath(a.block),
            text: a.node.nodeValue.trim().slice(0, 40),
            detail: `overlaps ${cssPath(b.block)} "${b.node.nodeValue.trim().slice(0, 40)}" by ${Math.round(ix)}×${Math.round(iy)}px`,
          });
        }
      }
    }
  }

  // E. Cut-off content (overflow hidden/clip with more content than the box). Marquees/sliders excluded.
  const SLIDERS = '.lp-marquee, .lp-track, [aria-roledescription="carousel"]';
  if (checks.includes('E')) {
    const EXCLUDE = `${SLIDERS}, .dd-sr, .sr-only`;
    for (const el of document.querySelectorAll('body *')) {
      const s = style(el);
      const hx = s.overflowX === 'hidden' || s.overflowX === 'clip';
      const hy = s.overflowY === 'hidden' || s.overflowY === 'clip';
      if (!hx && !hy) continue;
      if (el.matches(EXCLUDE) || el.closest(EXCLUDE) || hiddenByStyle(el)) continue;
      if (el === document.body || el === document.documentElement) continue;
      if (s.textOverflow === 'ellipsis') continue;
      const over = (hy && el.scrollHeight - el.clientHeight > 4) || (hx && el.scrollWidth - el.clientWidth > 4);
      if (!over) continue;
      // Only real content: a child (or text) that ends outside the box.
      const box = el.getBoundingClientRect();
      let cut = false;
      for (const c of el.querySelectorAll('*')) {
        const r = c.getBoundingClientRect();
        if (r.width < 2 || r.height < 2 || hiddenByStyle(c)) continue;
        if ((hy && (r.bottom > box.bottom + 4 || r.top < box.top - 4)) || (hx && (r.right > box.right + 4 || r.left < box.left - 4))) {
          if (c.matches('img, svg, picture, video, iframe') && c.closest('figure, .dd-photo, picture')) continue; // object-fit crops
          if (!(c.innerText || '').trim() && !c.matches('img, input, button, a, select, textarea')) continue;
          cut = true;
          break;
        }
      }
      if (cut) issues.push({ check: 'E', sel: cssPath(el), text: text(el).slice(0, 40), detail: `content ${el.scrollWidth}×${el.scrollHeight} in a ${el.clientWidth}×${el.clientHeight} box` });
    }
  }

  // F. iOS input zoom: text inputs, selects and textareas under 16px at phone widths.
  if (checks.includes('F') && phone) {
    for (const el of document.querySelectorAll('input, select, textarea')) {
      if (el.matches('[type=hidden], [type=radio], [type=checkbox], [type=submit], [type=button]') || hiddenByStyle(el)) continue;
      const fs = parseFloat(style(el).fontSize);
      if (fs < 16) issues.push({ check: 'F', sel: cssPath(el), text: el.name || el.id, detail: `font-size ${fs}px` });
    }
  }

  // G. Tap targets in forms and the bottom bar (44×44) at phone widths.
  if (checks.includes('G') && phone) {
    const targets = document.querySelectorAll(
      'form button, form a, form label:has(input[type=radio]), form label:has(input[type=checkbox]), form select, form input:not([type=hidden]):not([type=radio]):not([type=checkbox]), .dd-sticky-bar a, .lp-sticky a',
    );
    for (const el of targets) {
      if (hiddenByStyle(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      if (r.width < 44 - 0.5 || r.height < 44 - 0.5) {
        const inline = el.tagName === 'A' && style(el).display === 'inline';
        issues.push({ check: 'G', sel: cssPath(el), text: text(el), detail: `${Math.round(r.width)}×${Math.round(r.height)}px${inline ? ' (inline text link)' : ''}` });
      }
    }
  }

  // H. Images/embeds wider than their container.
  if (checks.includes('H')) {
    for (const el of document.querySelectorAll('img, iframe, video, embed, object')) {
      if (hiddenByStyle(el) || el.closest(SLIDERS)) continue; // a marquee scrolls its cards past the edge on purpose
      const r = el.getBoundingClientRect();
      const parent = el.parentElement;
      if (!parent || r.width < 2) continue;
      const pr = parent.getBoundingClientRect();
      const ps = style(parent);
      const inner = pr.width - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight) - parseFloat(ps.borderLeftWidth) - parseFloat(ps.borderRightWidth);
      if (style(el).position === 'absolute') continue; // fills a positioned frame (fill images)
      if (r.width > inner + 1 && r.width > vw - 0) issues.push({ check: 'H', sel: cssPath(el), text: el.alt || el.src || '', detail: `${Math.round(r.width)}px wide in a ${Math.round(inner)}px container` });
      else if (r.right > vw + 1) issues.push({ check: 'H', sel: cssPath(el), text: el.alt || '', detail: `right edge ${Math.round(r.right)} > viewport ${vw}` });
    }
  }
  return issues;
}

// ---------------------------------------------------------------------------------------------------------------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Local runs are plain http. The site's CSP has upgrade-insecure-requests and it sends HSTS; WebKit applies both
// to localhost too (Chromium exempts localhost), so its CSS, JS and images would be fetched over https and fail.
// Locally only, those two headers are removed from page responses. Live runs are untouched.
async function newContext(browser, ctx) {
  const context = await browser.newContext({ ...ctx, reducedMotion: 'reduce' });
  if (!LIVE && BASE.startsWith('http://')) {
    await context.route('**/*', async (route) => {
      // Only this site's own pages (not embedded maps or other cross-site frames).
      if (route.request().resourceType() !== 'document' || !route.request().url().startsWith(BASE)) return route.continue();
      const response = await route.fetch();
      const headers = { ...response.headers() };
      delete headers['strict-transport-security'];
      if (headers['content-security-policy']) headers['content-security-policy'] = headers['content-security-policy'].replace(/;?\s*upgrade-insecure-requests/, '');
      return route.fulfill({ response, headers });
    });
  }
  return context;
}
let shots = 0;
const shotKeys = new Set();
const slug = (s) => s.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 80) || 'root';

async function shoot(page, file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file });
}

async function scrollPass(page, cfg, url, stateName, record, { checksEach, checksTop }) {
  const phone = PHONE_GROUPS.has(cfg.group);
  const vh = cfg.ctx.viewport.height;
  const step = Math.max(100, Math.floor(vh / 2));
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(150);
  let y = 0;
  for (let i = 0; i < 400; i++) {
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    const maxY = Math.max(0, height - vh);
    const atBottom = y >= maxY;
    const checks = i === 0 ? [...new Set([...checksTop, ...checksEach])] : atBottom ? [...new Set([...checksEach, 'C'])] : checksEach;
    const tc = Date.now();
    const issues = await page.evaluate(inPageChecks, { phone, atBottom, checks, width: cfg.ctx.viewport.width });
    if (DEBUG) console.log(`    step ${i} y=${y}/${maxY} checks ${checks.join('')} ${Date.now() - tc}ms, ${issues.length} issues`);
    for (const issue of issues) await record(issue, { y, state: stateName, atBottom });
    if (atBottom) break;
    y = Math.min(maxY, y + step);
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await sleep(LIVE ? 120 : 60);
  }
}

async function runPage(browser, cfg, url, results) {
  const context = await newContext(browser, cfg.ctx);
  const page = await context.newPage();
  // Playwright's default action timeout is infinite: a stuck click or scroll becomes an error here, not a hang.
  page.setDefaultTimeout(10000);
  const found = new Map();
  const t0 = Date.now();
  const lap = (what) => DEBUG && console.log(`  ${url} ${cfg.engine} ${cfg.name} ${what} +${Date.now() - t0}ms`);
  const rec = { url, config: cfg.name, group: cfg.group, engine: cfg.engine, reportOnly: reportOnly(url), template: template(url), issues: [], states: [], error: null, cls: null };
  const record = async (issue, where) => {
    const key = `${issue.check}|${issue.sel}|${issue.detail.replace(/\d+/g, '#')}|${where.state}`;
    if (found.has(key)) return;
    const item = { ...issue, state: where.state, y: where.y };
    found.set(key, item);
    const shotKey = `${url}|${cfg.name}|${cfg.engine}|${issue.check}|${where.state}`;
    if (!shotKeys.has(shotKey) && shots < MAX_SHOTS && issue.check !== 'B') {
      shotKeys.add(shotKey);
      shots++;
      item.shot = path.join(OUT, 'fail', `${slug(url)}__${slug(cfg.engine + '-' + cfg.name)}__${issue.check}-${slug(where.state)}-y${where.y}.png`);
      await shoot(page, item.shot).catch(() => (item.shot = undefined));
    }
  };
  try {
    if (cfg.group === 'phone' && cfg.engine === 'chromium' && cfg.name.startsWith('iPhone 13')) {
      await page.addInitScript(() => {
        window.__cls = 0;
        try {
          new PerformanceObserver((list) => {
            for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
          }).observe({ type: 'layout-shift', buffered: true });
        } catch {}
      });
    }
    const res = await page.goto(BASE + withQuery(url), { waitUntil: 'load', timeout: 45000 });
    rec.status = res?.status();
    await page.evaluate(() => document.fonts && document.fonts.ready);
    await sleep(LIVE ? 800 : 300);

    // 1 + 5. As loaded, scrolled top to bottom.
    lap('loaded');
    rec.states.push('loaded');
    await scrollPass(page, cfg, url, 'loaded', record, { checksEach: ['A', 'D'], checksTop: ['B', 'C', 'E', 'F', 'G', 'H'] });
    if (cfg.group === 'phone' && cfg.engine === 'chromium' && cfg.name.startsWith('iPhone 13')) {
      rec.cls = await page.evaluate(() => window.__cls ?? null);
      if (rec.cls > 0.1) await record({ check: 'H', sel: 'document', text: '', detail: `CLS ${rec.cls.toFixed(3)} > 0.1 on load` }, { y: 0, state: 'loaded' });
    }

    try {
      lap('scrolled');
    // 2. Mobile menu open, then closed.
      await page.evaluate(() => window.scrollTo(0, 0));
      const burger = page.locator('.dd-burger, header button[aria-controls][aria-expanded]').first();
      if ((await burger.count()) && (await burger.isVisible())) {
        rec.states.push('menu');
        await burger.click({ timeout: 5000 });
        await sleep(250);
        const menuIssues = await page.evaluate((W) => {
          const out = [];
          const id = document.querySelector('.dd-burger, header button[aria-controls]')?.getAttribute('aria-controls');
          const menu = id && document.getElementById(id);
          if (!menu || getComputedStyle(menu).display === 'none') out.push({ check: 'A', sel: '#' + id, text: '', detail: 'menu did not open' });
          else {
            const r = menu.getBoundingClientRect();
            const scrollable = menu.scrollHeight > menu.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(menu).overflowY);
            if (r.bottom > window.innerHeight + 1 && !scrollable && document.documentElement.scrollHeight <= window.innerHeight)
              out.push({ check: 'E', sel: '#' + id, text: '', detail: `open menu ends at ${Math.round(r.bottom)}px below a ${window.innerHeight}px screen and can't scroll` });
            // Every menu link must be reachable: inside the menu box or scrollable into view.
            for (const a of menu.querySelectorAll('a, button, summary')) {
              const ar = a.getBoundingClientRect();
              if (ar.width && (ar.right > W + 1 || ar.left < -1)) out.push({ check: 'C', sel: a.textContent.trim(), text: '', detail: 'menu item off screen sideways' });
            }
          }
          if (Math.max(document.documentElement.scrollWidth, innerWidth) > W) out.push({ check: 'C', sel: 'menu open', text: '', detail: `page ${Math.max(document.documentElement.scrollWidth, innerWidth)}px wide on a ${W}px screen` });
          return out;
        }, cfg.ctx.viewport.width);
        for (const i of menuIssues) await record(i, { y: 0, state: 'menu-open' });
        await burger.click({ timeout: 5000 });
        await sleep(250);
        const closed = await page.evaluate(() => {
          const id = document.querySelector('.dd-burger, header button[aria-controls]')?.getAttribute('aria-controls');
          const menu = id && document.getElementById(id);
          const open = menu && getComputedStyle(menu).display !== 'none' && menu.getBoundingClientRect().height > 0;
          const locked = getComputedStyle(document.body).overflow === 'hidden' || getComputedStyle(document.documentElement).overflow === 'hidden';
          return { open: !!open, locked };
        });
        if (closed.open) await record({ check: 'A', sel: 'menu', text: '', detail: 'menu still open after closing' }, { y: 0, state: 'menu-closed' });
        if (closed.locked) await record({ check: 'A', sel: 'body', text: '', detail: 'page scroll still locked after closing the menu' }, { y: 0, state: 'menu-closed' });
      }

    } catch (error) {
      rec.error = (rec.error ? rec.error + '; ' : '') + 'menu: ' + String(error.message || error).split('\n')[0];
    }
    try {
      lap('menu');
    // 3. Quote form: step 1 → pick options → step 2 (local only; never the final submit).
      if (!LIVE) {
        const form = page.locator('form.dd-sf, form.lp-form, main form').first();
        if (await form.count()) {
          const radio = form.locator('input[type=radio]').first();
          if (await radio.count()) {
            rec.states.push('form-step-2');
            await form.scrollIntoViewIfNeeded();
            await form.locator('label:has(input[type=radio])').first().click({ timeout: 5000 });
            const chip = form.locator('label:has(input[type=checkbox])').first();
            if (await chip.count()) await chip.click({ timeout: 5000 });
            const next = form.locator('button[type=submit], button:has-text("Continue"), button:has-text("Next")').first();
            const label = (await next.innerText().catch(() => '')).trim();
            // Only a "continue/next" button; anything that looks like the final submit is never clicked.
            if (/continue|next/i.test(label)) {
              await next.click({ timeout: 5000 });
              await sleep(300);
              await form.scrollIntoViewIfNeeded();
              const issues = await page.evaluate(inPageChecks, { phone: PHONE_GROUPS.has(cfg.group), atBottom: false, checks: ['A', 'C', 'D', 'F', 'G'], width: cfg.ctx.viewport.width });
              for (const i of issues) if (i.check !== 'A' || /form/.test(i.sel)) await record(i, { y: await page.evaluate(() => scrollY), state: 'form-step-2' });
            }
          }
        }
      }

    } catch (error) {
      rec.error = (rec.error ? rec.error + '; ' : '') + 'form: ' + String(error.message || error).split('\n')[0];
    }
    try {
      lap('form');
    // 4. FAQ/accordions expanded, then scrolled top to bottom again.
      const details = await page.locator('main details').count();
      if (details) {
        rec.states.push('faq-open');
        await page.evaluate(() => document.querySelectorAll('main details').forEach((el) => (el.open = true)));
        await sleep(200);
        await scrollPass(page, cfg, url, 'faq-open', record, { checksEach: ['A', 'D'], checksTop: ['C', 'E'] });
      }
    } catch (error) {
      rec.error = (rec.error ? rec.error + '; ' : '') + 'faq: ' + String(error.message || error).split('\n')[0];
    }
  } catch (error) {
    rec.error = String(error.message || error).split('\n')[0];
  }
  lap('done');
  rec.issues = [...found.values()];
  results.push(rec);
  await context.close();
  if (LIVE) await sleep(LIVE_PAUSE_MS);
}

async function templateShots(browserByEngine, urls) {
  const reps = {};
  for (const u of urls) {
    const t = template(u);
    if (!reps[t] && t !== 'other') reps[t] = u;
  }
  const out = [];
  for (const [t, u] of Object.entries(reps)) {
    for (const [engine, name, ctx] of [
      ['webkit', '390x844', { ...d('iPhone 13'), viewport: { width: 390, height: 844 } }],
      ['chromium', '1440x900', custom(1440, 900, false)],
    ]) {
      const browser = browserByEngine[engine];
      if (!browser) continue;
      const c = { ...ctx };
      if (!c.isMobile) { delete c.isMobile; delete c.hasTouch; delete c.userAgent; }
      const context = await newContext(browser, c);
      const page = await context.newPage();
      await page.goto(BASE + withQuery(u), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts && document.fonts.ready);
      // Lazy images: walk down once so they load, then back up.
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) {
          scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 80));
        }
        scrollTo(0, 0);
      });
      await sleep(400);
      const file = path.join(OUT, 'templates', `${t}__${engine}-${name}.png`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      await page.screenshot({ path: file, fullPage: true });
      out.push({ template: t, url: u, engine, size: name, file });
      await context.close();
      if (LIVE) await sleep(LIVE_PAUSE_MS);
    }
  }
  return out;
}

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) {
        const item = items[i++];
        await fn(item);
      }
    }),
  );
}

// ---------------------------------------------------------------------------------------------------------------
const started = Date.now();
const urls = await pages();
const cfgs = configs();
fs.mkdirSync(OUT, { recursive: true });
const launchers = { chromium, webkit, firefox };
const browserByEngine = {};
for (const e of ENGINES) browserByEngine[e] = await launchers[e].launch();

const results = [];
let shotsTemplates = [];
if (!TEMPLATES_ONLY) {
  const jobs = [];
  for (const cfg of cfgs) for (const u of urls) jobs.push({ cfg, u });
  let done = 0;
  await pool(jobs, CONCURRENCY, async ({ cfg, u }) => {
    await runPage(browserByEngine[cfg.engine], cfg, u, results);
    done++;
    if (done % 100 === 0 || done === jobs.length) console.log(`${done}/${jobs.length} page×device runs`);
  });
}
shotsTemplates = await templateShots(browserByEngine, urls);
for (const b of Object.values(browserByEngine)) await b.close();

// Summary: one row per page × device group (× engine), pass/fail and check letters.
const rows = new Map();
for (const r of results) {
  const key = `${r.url}|${r.group}|${r.engine}`;
  const row = rows.get(key) || { url: r.url, group: r.group, engine: r.engine, reportOnly: r.reportOnly, checks: new Set(), notes: [], shots: [], errors: [] };
  for (const i of r.issues) {
    row.checks.add(i.check);
    if (row.notes.length < 4) row.notes.push(`${i.check} [${r.config}${i.state !== 'loaded' ? `, ${i.state}` : ''}] ${i.sel}${i.text ? ` "${i.text}"` : ''}: ${i.detail}`);
    if (i.shot && row.shots.length < 2) row.shots.push(i.shot);
  }
  if (r.error) row.errors.push(`${r.config}: ${r.error}`);
  rows.set(key, row);
}
const summary = [...rows.values()].sort((a, b) => a.url.localeCompare(b.url) || a.group.localeCompare(b.group) || a.engine.localeCompare(b.engine));
const failing = summary.filter((r) => r.checks.size || r.errors.length);
const lines = [
  `# Layout sweep ${new Date().toISOString()}`,
  '',
  `Base: ${BASE}${LIVE ? ' (live, read-only, ?dd_internal=1)' : ''} · pages: ${urls.length} · device configs: ${cfgs.length} · runs: ${results.length} · ${Math.round((Date.now() - started) / 1000)} s`,
  `Rows (page × group × engine): ${summary.length}, failing: ${failing.length} (main site: ${failing.filter((r) => !r.reportOnly).length}, report-only / and /lp: ${failing.filter((r) => r.reportOnly).length})`,
  '',
  '| Page | Group | Engine | Result | Checks | What | Screenshot |',
  '|---|---|---|---|---|---|---|',
  ...summary.map(
    (r) =>
      `| ${r.url}${r.reportOnly ? ' (report-only)' : ''} | ${r.group} | ${r.engine} | ${r.checks.size || r.errors.length ? 'FAIL' : 'pass'} | ${[...r.checks].sort().join('')}${r.errors.length ? ' error' : ''} | ${[...r.notes, ...r.errors].join('<br>').replace(/\|/g, '/')} | ${r.shots.join('<br>')} |`,
  ),
];
fs.writeFileSync(path.join(OUT, 'summary.md'), lines.join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ base: BASE, live: LIVE, urls, configs: cfgs.map((c) => ({ name: c.name, group: c.group, engine: c.engine })), results, templates: shotsTemplates }, null, 1));
console.log(lines.slice(0, 4).join('\n'));
console.log(`Wrote ${path.join(OUT, 'summary.md')} and results.json`);
