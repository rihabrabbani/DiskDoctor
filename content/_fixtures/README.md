# Content fixtures (R1.7)

One example file per content type, rendered only by `/dev/ui/<type>` in `next dev` (404 in production,
never in the sitemap). Copy them as a starting point:

| Type | Public file | URL |
|---|---|---|
| problem | `content/problems/<service>/<problem>.mdx` (service = an existing service page id) | `/services/<service>/<problem>` |
| brand | `content/brands/<brand>.mdx` | `/brands/<brand>` |
| guide | `content/guides/<slug>.mdx` | `/guides/<slug>` |
| state | `content/states/maryland.mdx` or `virginia.mdx` | `/data-recovery-maryland`, `/data-recovery-virginia` |

Fields are documented in `src/lib/content.ts` (`TopicPage`). The build fails on: a missing field, an unknown
review/photo/diagram id, a price, a percentage, "same day" or "by appointment", and on a Virginia page
(`region: va`) any Maryland review, lab photo, or the words lab / Columbia / Maryland / MD.
The fixture copy is taken from existing site text; it is not for publishing.
