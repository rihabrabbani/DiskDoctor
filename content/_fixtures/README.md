# Content fixtures (R1.7)

One example file per content type, rendered only by `/dev/ui/<type>` in `next dev` (404 in production,
never in the sitemap). Copy them as a starting point:

Format: SEO OPS's schema (`docs/rebuild/content/SCHEMA.md`): frontmatter `type, url, parent, region, status,
metaTitle, description, h1, answer, review, reviewAlt, photo, schema, updated, faq, related, realQuestion,
redirectsFrom`; body components `<StopCallout>`, `<Process />`, `<CostDrivers />`, `<Diagram name="…" />`,
`<QuoteCTA />`, `<RealQuestion />`.

| Type | Public file | URL |
|---|---|---|
| problem | `content/problem/<problem>.mdx` | `/services/<service>/<problem>` |
| brand | `content/brand/<brand>.mdx` | `/brands/<brand>` |
| guide | `content/guide/<slug>.mdx` | `/guides/<slug>` |
| hub | `content/hub/data-recovery-maryland.mdx` / `data-recovery-virginia.mdx` | `/data-recovery-maryland`, `/data-recovery-virginia` |

Diagrams: `content/diagrams/<name>.svg` (R2); `<Diagram>` renders nothing while the file is missing.
Reviews are ids from `src/lp/trust/reviews.json`. The build fails on: a missing field, a URL that doesn't
match the folder/file name, an unknown review or photo, a price, and on a Virginia page (`region: va`) any C*
review, any lab photo (only P24), the words lab / Columbia / Maryland / MD, or a URL not ending in `-va`
(the hub excepted).
The fixture copy is taken from existing site text; it is not for publishing.
