import type { NextConfig } from "next";
import { REDIRECTS, activeRedirects } from "./src/data/redirects";
import { GONE_PATHS } from "./src/lib/gone";
import { checkRedirects } from "./scripts/check-redirects.mjs";

// R1.9: fails the build if an active redirect points nowhere, at a 410 page, or chains.
checkRedirects(REDIRECTS, { gonePaths: GONE_PATHS });

const nextConfig: NextConfig = {
  // Another lockfile higher up (~/package-lock.json) made Turbopack pick the home folder as the workspace
  // root, which broke next/font/google intermittently. The project folder is the root.
  turbopack: {
    root: process.cwd(),
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  // Blog and other content files are read at request time (ISR), so serverless functions need them.
  outputFileTracingIncludes: {
    '/**': ['./content/**/*'],
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  experimental: {
    optimizeCss: true,
  },
  compress: true,
  poweredByHeader: false,
  generateEtags: false,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
        ],
      },
      // Backup for the page's meta noindex, so the conversion page is never indexed.
      {
        source: '/thank-you',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex',
          },
        ],
      },
      // Ad landing pages: noindex (also in their meta), but not disallowed in robots.txt so AdsBot can crawl.
      {
        source: '/lp/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, follow',
          },
        ],
      },
      {
        source: '/sitemap.xml',
        headers: [
          {
            // SEO v7, V3: was a 1-day cache, which kept newly live posts out of the sitemap for up to a day.
            key: 'Cache-Control',
            value: 'public, max-age=0, s-maxage=600, stale-while-revalidate=600',
          },
        ],
      },
      {
        source: '/robots.txt',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, s-maxage=86400',
          },
        ],
      },
    ];
  },
  // R1.9: all redirects live in src/data/redirects.ts (active ones only).
  async redirects() {
    return activeRedirects().map((r) => ({ source: r.source, destination: r.destination, statusCode: r.statusCode }));
  },
};

export default nextConfig;