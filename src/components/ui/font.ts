import localFont from 'next/font/local';

// The site's typeface: Geist, as on the ad landing pages. Self-hosted from the `geist` package through
// next/font/local (one variable woff2 for all weights): display swap, a metric-matched fallback so text
// doesn't shift when it loads, and no fetch from Google at build time (next/font/google failed
// intermittently under Turbopack here). Headings use it through the --font-display token (site.css).
export const siteFont = localFont({
  src: '../../../node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2',
  weight: '100 900',
  variable: '--font-geist',
  display: 'swap',
  adjustFontFallback: 'Arial',
});
