import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Next 16 removed `next lint`; `npm run lint` runs ESLint directly with Next's flat configs.
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // The ad landing page components are frozen (Ads owns them; the rebuild may not edit them). Their few
  // existing findings stay visible as warnings instead of failing `npm run lint`.
  {
    files: ['src/components/lp/**'],
    rules: {
      'react-hooks/refs': 'warn',
      '@next/next/no-html-link-for-pages': 'warn',
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "node_modules/**",
    "diskdoctorsamerica.com-Coverage-2026-03-11/**",
    "seo-execution/**",
  ]),
]);
