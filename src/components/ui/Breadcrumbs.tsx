import Link from 'next/link';
import { breadcrumbSchema } from '@/lib/structuredData';
import { absoluteUrl } from '@/lib/site';

export type Crumb = { name: string; href: string };

/**
 * Breadcrumbs for every page below the homepage: Home / … / current page (not linked). `schema` adds the
 * BreadcrumbList JSON-LD with the same items.
 */
export default function Breadcrumbs({ items, schema = true }: { items: Crumb[]; schema?: boolean }) {
  const all = [{ name: 'Home', href: '/' }, ...items];
  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbSchema(all.map((c) => ({ name: c.name, url: absoluteUrl(c.href) })))),
          }}
        />
      )}
      <nav aria-label="Breadcrumb" className="dd-crumbs">
        <ol>
          {all.map((c, i) =>
            i === all.length - 1 ? (
              <li key={i}>
                <span aria-current="page">{c.name}</span>
              </li>
            ) : (
              <li key={i}>
                <Link href={c.href}>{c.name}</Link>
              </li>
            ),
          )}
        </ol>
      </nav>
    </>
  );
}
