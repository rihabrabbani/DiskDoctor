'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface Blog {
  id: string;
  slug?: string;
  title: string;
  excerpt: string;
  /** Lower-case title + body text, for the search box. */
  searchText: string;
  tags: string[];
  category?: string;
  readingTime?: number;
  image: { url: string; alt: string; width: number; height: number } | null;
  createdAt: string;
  updatedAt: string;
}

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

// The list renders on the server with every post (titles, excerpts, links in the HTML); the search box and
// tag filter only hide rows on the client.
export default function BlogPageClient({ initialBlogs }: { initialBlogs: Blog[] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('');

  // /blog?search=… (the WebSite SearchAction): read on the client so /blog itself stays static.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('search');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (q) setSearchTerm(q);
  }, []);

  const searchLower = searchTerm.toLowerCase();
  const filteredBlogs = initialBlogs.filter(
    (blog) => blog.searchText.includes(searchLower) && (!selectedTag || blog.tags.includes(selectedTag)),
  );
  const allTags = [...new Set(initialBlogs.flatMap((blog) => blog.tags))];
  const [first, ...rest] = filteredBlogs;
  const filtering = Boolean(searchTerm || selectedTag);

  return (
    <>
      <div className="dd-blog-tools">
        <label className="dd-field">
          <span className="dd-sr">Search blogs</span>
          <input type="search" placeholder="Search blogs..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </label>
        <label className="dd-field">
          <span className="dd-sr">Filter by topic</span>
          <select value={selectedTag} onChange={(e) => setSelectedTag(e.target.value)}>
            <option value="">All Categories</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filteredBlogs.length === 0 ? (
        <div className="dd-blog-empty">
          <h3 className="dd-h3">No blogs found</h3>
          <p className="dd-muted mt-2">{filtering ? 'Try adjusting your search criteria.' : 'Check back soon for new content!'}</p>
        </div>
      ) : (
        <>
          {first && !filtering && (
            <article className="dd-blog-feature">
              {first.image && (
                <Link href={`/blog/${first.slug || first.id}`} tabIndex={-1} aria-hidden="true" className="dd-blog-feature-media">
                  <Image src={first.image.url} alt="" fill sizes="(min-width: 960px) 50vw, 100vw" priority />
                </Link>
              )}
              <div>
                <p className="dd-blog-meta">
                  <time dateTime={first.createdAt}>{formatDate(first.createdAt)}</time>
                  {first.readingTime ? <span> · {first.readingTime} min read</span> : null}
                </p>
                <h2 className="dd-h2 mt-3">
                  <Link href={`/blog/${first.slug || first.id}`}>{first.title}</Link>
                </h2>
                <p className="dd-lead mt-4">{first.excerpt}</p>
                <ul className="dd-tags mt-5">
                  {first.tags.slice(0, 2).map((tag) => (
                    <li key={tag} className="dd-tag">
                      {tag}
                    </li>
                  ))}
                </ul>
                <p className="mt-6">
                  <Link href={`/blog/${first.slug || first.id}`} className="dd-link">
                    Read More <span aria-hidden="true">→</span>
                  </Link>
                </p>
              </div>
            </article>
          )}
          <ul className="dd-list dd-blog-list">
            {(filtering ? filteredBlogs : rest).map((blog) => (
              <li key={blog.id}>
                <article className="dd-blog-row">
                  <p className="dd-blog-meta">
                    <time dateTime={blog.createdAt}>{formatDate(blog.createdAt)}</time>
                  </p>
                  <div>
                    <h2 className="dd-h3">
                      <Link href={`/blog/${blog.slug || blog.id}`}>{blog.title}</Link>
                    </h2>
                    <p className="mt-2 dd-muted">{blog.excerpt}</p>
                    <ul className="dd-tags mt-3">
                      {blog.tags.slice(0, 2).map((tag) => (
                        <li key={tag} className="dd-tag">
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link href={`/blog/${blog.slug || blog.id}`} className="dd-link dd-blog-more">
                    Read More <span aria-hidden="true">→</span>
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
