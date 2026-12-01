# Copilot instructions for DiskDoctor

## Architecture snapshot
- Next.js App Router app (Next 16). No database and no env vars are needed to build or run it.
- Marketing site + service/location pages come from static datasets in `src/data/*`.
- Blog posts are files: `content/blog/<slug>.mdx` (YAML frontmatter + MDX body), read by `src/lib/blog.ts`
  and rendered on the server by `src/lib/mdx.tsx`. There is no admin area and no write API.
- Ad landing pages live in `src/app/lp/**`, `src/components/lp/**`, `src/lp/**` and `src/app/api/lp-*`.

## Blog posts
- Frontmatter: `title`, `metaTitle` (optional `<title>`), `description`, `excerpt` (optional listing text),
  `publishDate` (ISO 8601 with time zone), `updated`, `author`, `category`, `tags`, `relatedService`
  (a `/services/...` path), `readingTime`, `image` + `imageAlt` (a real photo in `public/`), `keyTakeaways`,
  `faq` (list of `{ q, a }`), `legacyId` (old MongoDB UUID, redirected to the slug).
- A post with a future `publishDate` is a 404, not listed and not in the sitemap until that moment;
  `/blog`, `/blog/[id]`, `sitemap.ts` and `llms.txt` revalidate every 600 s, so it appears without a deploy.
- Redirects: all in `src/data/redirects.ts` (build fails on a missing target or a chain); removed posts answer 410 via `src/lib/gone.ts`.

## Developer workflows
- Install/start: `npm install` then `npm run dev`.
- Production checks: `npm run build`, `npm run lint`, `npm run start`.
- Before committing a content change: `node scripts/page-dates.mjs` (sitemap lastmod).

## Guardrails when editing
- SEO/structured data is first-class; preserve metadata + JSON-LD behaviour in `src/app/layout.tsx`,
  `src/lib/structuredData.ts`, and route-level `generateMetadata()` functions.
- Keep `src/data/allServices.ts` and `src/data/locations.ts` as source of truth for service/location pages.
